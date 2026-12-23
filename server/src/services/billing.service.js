import billingRepository from "../repositories/billing.repository.js";
import companyService from "./company.service.js";
import ApiError from "../utils/ApiError.js";
import quotaService from "./quota.service.js";

class BillingService {
  async getOverview(currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const [subscription, invoices, usage, plans, quota] = await Promise.all([
      billingRepository.getCurrentSubscription(company.id),
      billingRepository.getInvoices(company.id),
      billingRepository.getUsage(company.id),
      billingRepository.getAvailablePlans(),
      quotaService.getCompanyQuota(company.id),
    ]);

    // Subscription içindeki planı şirketin gerçek kota değerleriyle birleştir.
    const effectiveSubscription = subscription
      ? {
          ...subscription,
          plan: subscription.plan
            ? {
                ...subscription.plan,
                max_users: quota.max_users,
                max_teams: quota.max_teams,
                max_customers: quota.max_customers,
                max_leads: quota.max_leads,
              }
            : subscription.plan,
        }
      : subscription;

    return {
      company: {
        id: company.id,
        name: company.name,
        plan: company.plan,
      },

      subscription: effectiveSubscription,

      usage,

      quota: {
        max_users: quota.max_users,
        max_teams: quota.max_teams,
        max_customers: quota.max_customers,
        max_leads: quota.max_leads,
        enterprise_contract_id: quota.enterprise_contract_id ?? null,
      },

      plans,
      invoices,
    };
  }

  async subscribeFree(userId, planId) {
    // Çalışanın bağlı olduğu şirketi bul.
    const company = await companyService.getCurrentCompany(userId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    // Frontend'den gelen planId'ye güvenmiyoruz.
    // Planı veritabanından tekrar çekiyoruz.
    const plan = await billingRepository.getPlanById(planId);

    if (!plan) {
      throw new ApiError("Plan bulunamadı.", 404);
    }

    // Bu endpoint yalnızca FREE plan için kullanılabilir.
    if (plan.code !== "FREE") {
      throw new ApiError(
        "Sadece ÜCRETSİZ plan ödeme yapmadan etkinleştirilebilir..",
        400,
      );
    }

    // Şirketin zaten aktif aboneliği var mı?
    const currentSubscription = await billingRepository.getCurrentSubscription(
      company.id,
    );

    if (currentSubscription) {
      throw new ApiError("Şirket zaten aktif bir aboneliğe sahip.", 409);
    }

    const subscription = await billingRepository.createFreeSubscription(
      company.id,
      plan.id,
    );

    return subscription;
  }

  getPlanOrder(planCode) {
    const planOrder = {
      FREE: 0,
      STARTER: 1,
      PRO: 2,
      GROWTH: 3,
      ENTERPRISE: 4,
    };

    return planOrder[planCode];
  }

  async handleSubscriptionUpgrade({
    company,
    currentSubscription,
    currentPlan,
    targetPlan,
  }) {
    // Ödeme sağlayıcısı entegrasyonu sonraki adımlarda burada başlayacak.
    //
    // Örnek gelecek akış:
    //
    // const checkoutSession =
    //   await paymentService.createCheckoutSession({
    //     company,
    //     subscription: currentSubscription,
    //     currentPlan,
    //     targetPlan,
    //   });
    //
    // return {
    //   type: "checkout_required",
    //   checkout_url: checkoutSession.url,
    // };

    throw new ApiError(
      "Ücretli plan yükseltmeleri için ödeme adımı gereklidir.",
      409,
    );
  }

  async handleSubscriptionDowngrade({
    company,
    currentSubscription,
    currentPlan,
    targetPlan,
  }) {
    const usage = await billingRepository.getUsage(company.id);

    const limitChecks = [
      {
        key: "users",
        limit: targetPlan.max_users,
      },
      {
        key: "teams",
        limit: targetPlan.max_teams,
      },
      {
        key: "customers",
        limit: targetPlan.max_customers,
      },
      {
        key: "leads",
        limit: targetPlan.max_leads,
      },
    ];

    const exceededLimits = limitChecks
      .filter(
        ({ key, limit }) =>
          limit !== null && limit !== undefined && usage[key] > Number(limit),
      )
      .map(({ key, limit }) => ({
        resource: key,
        current: usage[key],
        limit: Number(limit),
      }));

    if (exceededLimits.length > 0) {
      throw new ApiError(
        `Current usage exceeds the selected plan limits: ${exceededLimits
          .map((item) => `${item.resource} ${item.current}/${item.limit}`)
          .join(", ")}.`,
        409,
      );
    }

    if (currentSubscription.pending_plan_id === targetPlan.id) {
      throw new ApiError("Bu plan değişikliği zaten planlandı.", 409);
    }

    const subscription = await billingRepository.scheduleSubscriptionPlanChange(
      currentSubscription.id,
      targetPlan.id,
    );

    if (!subscription) {
      throw new ApiError(
        "Subscription plan change could not be scheduled.",
        500,
      );
    }

    return {
      type: "scheduled_downgrade",

      subscription,

      current_plan: currentPlan,

      pending_plan: targetPlan,

      effective_at: currentSubscription.current_period_end,
    };
  }

  async changeSubscriptionPlan(userId, planId) {
    const company = await companyService.getCurrentCompany(userId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const targetPlan = await billingRepository.getPlanById(planId);

    if (!targetPlan) {
      throw new ApiError("Plan bulunamadı.", 404);
    }

    if (targetPlan.code === "ENTERPRISE") {
      throw new ApiError("Kurumsal plan özel bir teklif gerektirir.", 400);
    }

    const currentSubscription = await billingRepository.getCurrentSubscription(
      company.id,
    );

    if (!currentSubscription) {
      throw new ApiError("Şirketin aktif bir aboneliği yok.", 404);
    }

    const currentPlan = currentSubscription.plan;

    if (!currentPlan) {
      throw new ApiError("Geçerli abonelik planı bulunamadı.", 404);
    }

    if (currentPlan.id === targetPlan.id) {
      throw new ApiError("Bu plan zaten aktif.", 409);
    }

    const currentOrder = this.getPlanOrder(currentPlan.code);
    const targetOrder = this.getPlanOrder(targetPlan.code);

    if (currentOrder === undefined || targetOrder === undefined) {
      throw new ApiError("Geçersiz şirket planı.", 400);
    }
    // ==========================
    // UPGRADE
    // ==========================
    if (targetOrder > currentOrder) {
      return this.handleSubscriptionUpgrade({
        company,
        currentSubscription,
        currentPlan,
        targetPlan,
      });
    }

    // ==========================
    // DOWNGRADE
    // ==========================
    return this.handleSubscriptionDowngrade({
      company,
      currentSubscription,
      currentPlan,
      targetPlan,
    });
  }

  async createEnterpriseRequest(userId, payload = {}) {
    const company = await companyService.getCurrentCompany(userId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const existingRequest = await billingRepository.getPendingEnterpriseRequest(
      company.id,
    );

    if (existingRequest) {
      throw new ApiError(
        "Bu şirket için zaten bekleyen bir Enterprise talebi bulunuyor.",
        409,
      );
    }
    const {
      contact_name = null,
      contact_email = null,
      contact_phone = null,
      employee_count = null,
      message = null,
    } = payload;

    const normalizedEmployeeCount =
      employee_count === null ||
      employee_count === undefined ||
      employee_count === ""
        ? null
        : Number(employee_count);

    if (
      normalizedEmployeeCount !== null &&
      (!Number.isInteger(normalizedEmployeeCount) ||
        normalizedEmployeeCount < 1)
    ) {
      throw new ApiError("Çalışan sayısı geçerli bir sayı olmalıdır.", 400);
    }

    const request = await billingRepository.createEnterpriseRequest({
      companyId: company.id,
      requestedBy: userId,
      contactName: contact_name?.trim() || null,
      contactEmail: contact_email?.trim() || null,
      contactPhone: contact_phone?.trim() || null,
      employeeCount: normalizedEmployeeCount,
      message: message?.trim() || null,
    });

    if (!request) {
      throw new ApiError("Enterprise talebi oluşturulamadı.", 500);
    }

    return {
      type: "enterprise_request_created",
      request,
    };
  }

  async cancelScheduledPlanChange(userId) {
    const company = await companyService.getCurrentCompany(userId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const currentSubscription = await billingRepository.getCurrentSubscription(
      company.id,
    );

    if (!currentSubscription) {
      throw new ApiError("Şirketin aktif bir aboneliği yok.", 404);
    }

    if (!currentSubscription.pending_plan_id) {
      throw new ApiError("İptal edilecek plan değişikliği yok.", 409);
    }

    const subscription = await billingRepository.cancelScheduledPlanChange(
      currentSubscription.id,
    );

    if (!subscription) {
      throw new ApiError("Planlanan değişiklik iptal edilemedi.", 500);
    }

    return {
      type: "scheduled_plan_change_cancelled",
      subscription,
      current_plan: currentSubscription.plan,
    };
  }

  async processScheduledPlanChanges() {
    const dueSubscriptions =
      await billingRepository.getDueScheduledPlanChanges();

    if (dueSubscriptions.length === 0) {
      return {
        processed: 0,
        subscriptions: [],
      };
    }

    const processedSubscriptions = [];

    for (const subscription of dueSubscriptions) {
      const targetPlan = await billingRepository.getPlanById(
        subscription.pending_plan_id,
      );

      if (!targetPlan) {
        continue;
      }

      const updatedSubscription =
        await billingRepository.applyScheduledPlanChange(
          subscription.id,
          targetPlan.id,
        );

      if (!updatedSubscription) {
        continue;
      }

      await billingRepository.updateCompanyPlan(
        subscription.company_id,
        targetPlan.code,
      );

      processedSubscriptions.push({
        subscription_id: subscription.id,
        company_id: subscription.company_id,
        previous_plan_id: subscription.plan_id,
        new_plan_id: targetPlan.id,
        new_plan_code: targetPlan.code,
      });
    }

    return {
      processed: processedSubscriptions.length,
      subscriptions: processedSubscriptions,
    };
  }
}

export default new BillingService();
