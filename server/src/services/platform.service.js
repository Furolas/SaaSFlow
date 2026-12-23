import platformRepository from "../repositories/platform.repository.js";
import ApiError from "../utils/ApiError.js";

class PlatformService {
  async me(userId) {
    if (!userId) {
      throw new ApiError("Kullanıcı kimliği gerekli.", 400);
    }

    return platformRepository.getProfile(userId);
  }

  async getDashboardStats() {
    return platformRepository.getDashboardStats();
  }

  async getCompanies(filters = {}) {
    return platformRepository.getCompanies(filters);
  }

  async getCompanyById(companyId) {
    const result = await platformRepository.getCompanyById(companyId);

    if (!result) {
      throw new ApiError("Platform şirketi bulunamadı.", 404);
    }

    return result;
  }

  async getDashboardActivity(days) {
    return platformRepository.getDashboardActivity(days);
  }

  async getRecentDashboardData() {
    return platformRepository.getRecentDashboardData();
  }

  async getPlans() {
    return platformRepository.getPlans();
  }

  async createPlan(payload) {
    return platformRepository.createPlan(payload);
  }

  async updatePlan(planId, payload) {
    const plan = await platformRepository.updatePlan(planId, payload);

    if (!plan) {
      throw new ApiError("Platform planı bulunamadı.", 404);
    }

    return plan;
  }

  async updatePlanStatus(planId, status) {
    const plan = await platformRepository.updatePlanStatus(planId, status);

    if (!plan) {
      throw new ApiError("Platform planı bulunamadı.", 404);
    }

    return plan;
  }

  async deletePlan(planId) {
    const plan = await platformRepository.deletePlan(planId);

    if (!plan) {
      throw new ApiError("Platform planı bulunamadı.", 404);
    }

    return plan;
  }

  async getSubscriptions(filters = {}) {
    await platformRepository.syncSubscriptionLifecycle();

    return platformRepository.getSubscriptions(filters);
  }

  async createSubscription(payload) {
    if (!payload.company_id) {
      throw new ApiError("Şirket kimliği gerekli.", 400);
    }

    if (!payload.plan_id) {
      throw new ApiError("Plan kimliği gerekli.", 400);
    }

    // Önce tarihleri gelmiş aboneliklerin durumlarını güncelle.
    await platformRepository.syncSubscriptionLifecycle();

    // Şirketin hâlihazırda devam eden aboneliği var mı?
    const existingSubscription =
      await platformRepository.getCurrentSubscriptionByCompany(
        payload.company_id,
      );

    if (existingSubscription) {
      throw new ApiError("Bu şirket zaten aktif bir aboneliğe sahip.", 409);
    }

    const plan = await platformRepository.getPlanById(payload.plan_id);

    if (!plan) {
      throw new ApiError("Platform planı bulunamadı.", 404);
    }

    if (plan.status !== "active") {
      throw new ApiError("Pasif plan atanamaz.", 400);
    }

    const subscription = await platformRepository.createSubscription(payload);

    await platformRepository.updateCompanyPlan(payload.company_id, plan.code);

    return subscription;
  }

  async updateSubscription(subscriptionId, payload) {
    if (!subscriptionId) {
      throw new ApiError("Abonelik kimliği gerekli.", 400);
    }

    const allowedFields = [
      "plan_id",
      "status",
      "current_period_start",
      "current_period_end",
      "cancel_at",
      "external_id",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (payload[field] !== undefined) {
        updateData[field] = payload[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new ApiError("Geçerli abonelik alanları sağlanmadı.", 400);
    }

    // Subscription period kontrolü
    if (updateData.current_period_start && updateData.current_period_end) {
      const start = new Date(updateData.current_period_start);
      const end = new Date(updateData.current_period_end);

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new ApiError("Geçersiz abonelik dönemi.", 400);
      }

      if (end <= start) {
        throw new ApiError(
          "Abonelik dönemi bitiş tarihi, dönem başlangıç tarihinden sonra olmalıdır.",
          400,
        );
      }
    }

    // Yeni plan gönderildiyse önce planın gerçekten var olduğunu doğrula
    let newPlan = null;

    if (updateData.plan_id) {
      newPlan = await platformRepository.getPlanById(updateData.plan_id);

      if (!newPlan) {
        throw new ApiError("Platform planı bulunamadı.", 404);
      }

      if (newPlan.status !== "active") {
        throw new ApiError("Pasif plan atanamaz.", 400);
      }
    }

    // Subscription'ı güncelle
    const subscription = await platformRepository.updateSubscription(
      subscriptionId,
      updateData,
    );

    if (!subscription) {
      throw new ApiError("Platform aboneliği bulunamadı.", 404);
    }

    // Plan değiştiyse company.plan alanını da senkronla
    if (newPlan) {
      const company = await platformRepository.updateCompanyPlan(
        subscription.company_id,
        newPlan.code,
      );

      if (!company) {
        throw new ApiError(
          "Şirket abonelik planıyla senkronize edilemedi.",
          400,
        );
      }
    }

    return subscription;
  }

  async renewSubscription(subscriptionId, payload = {}) {
    // Önce mevcut aboneliği kontrol et.
    const existingSubscription =
      await platformRepository.getSubscriptionById(subscriptionId);

    if (!existingSubscription) {
      throw new ApiError("Platform aboneliği bulunamadı.", 404);
    }

    // Renewal sadece past_due aboneliklerde yapılabilir.
    if (existingSubscription.status !== "past_due") {
      throw new ApiError(
        "Sadece geçici abonelikler yeniden aktif hale getirilebilir.",
        409,
      );
    }

    // Aboneliği yeniden aktif hale getir.
    const subscription = await platformRepository.renewSubscription(
      subscriptionId,
      payload,
    );

    if (!subscription) {
      throw new ApiError(
        "Platform aboneliği yeniden aktif hale getirilemedi.",
        400,
      );
    }

    // Bağlı olduğu planı getir.
    const plan = await platformRepository.getPlanById(subscription.plan_id);

    if (!plan) {
      throw new ApiError("Platform planı bulunamadı.", 404);
    }

    // Şirket planını subscription planıyla senkronla.
    await platformRepository.updateCompanyPlan(
      subscription.company_id,
      plan.code,
    );

    return subscription;
  }

  async cancelSubscription(subscriptionId, cancelAt = null) {
    const subscription = await platformRepository.cancelSubscription(
      subscriptionId,
      cancelAt,
    );

    if (!subscription) {
      throw new ApiError("Platform aboneliği bulunamadı.", 404);
    }

    return subscription;
  }
  async getQuotas() {
    return platformRepository.getQuotas();
  }

  async generateRecurringInvoices() {
    const settings = await this.getSettings();

    const subscriptions = await platformRepository.getBillableSubscriptions();

    const results = {
      created: 0,
      skipped: 0,
    };

    for (const subscription of subscriptions) {
      const periodStart = subscription.current_period_start;
      const periodEnd = subscription.current_period_end;

      if (!periodStart || !periodEnd) {
        results.skipped += 1;
        continue;
      }

      // Plan aktif ve fiyat bilgisi mevcut olmalı.
      if (!subscription.plan || subscription.plan.status !== "active") {
        results.skipped += 1;
        continue;
      }

      // Aynı subscription + aynı dönem için fatura var mı?
      const existingInvoice =
        await platformRepository.getInvoiceByBillingPeriod(
          subscription.id,
          periodStart,
          periodEnd,
        );

      if (existingInvoice) {
        results.skipped += 1;
        continue;
      }

      const price = Number(subscription.plan.price_monthly ?? 0);

      if (!Number.isFinite(price) || price < 0) {
        results.skipped += 1;
        continue;
      }

      const issuedAt = new Date();
      const dueAt = new Date(
        issuedAt.getTime() + settings.invoice_due_days * 24 * 60 * 60 * 1000,
      );

      const invoiceNumber = await platformRepository.getNextInvoiceNumber(
        settings.invoice_prefix,
      );

      await platformRepository.createInvoice({
        company_id: subscription.company_id,
        subscription_id: subscription.id,

        // Fatura kesildiği andaki plan snapshot'ı
        plan_id: subscription.plan.id,
        plan_code: subscription.plan.code,
        plan_name: subscription.plan.name,
        unit_price: price,

        invoice_number: invoiceNumber,

        provider: "manual",
        status: "open",

        currency: subscription.plan.currency || settings.default_currency,

        subtotal: price,
        tax_amount: 0,
        total_amount: price,

        issued_at: issuedAt.toISOString(),
        due_at: dueAt.toISOString(),

        billing_period_start: periodStart,
        billing_period_end: periodEnd,

        notes: `Otomatik ${subscription.plan.name} abonelik faturası`,
      });

      results.created += 1;
    }

    return results;
  }
  async getInvoices(filters = {}) {
    return platformRepository.getInvoices(filters);
  }
  async createInvoice(payload) {
    const settings = await this.getSettings();

    const now = new Date();

    const issuedAt = payload.issued_at ? new Date(payload.issued_at) : now;

    const dueAt = payload.due_at
      ? new Date(payload.due_at)
      : new Date(
          issuedAt.getTime() + settings.invoice_due_days * 24 * 60 * 60 * 1000,
        );

    const invoiceNumber =
      payload.invoice_number?.trim() ||
      (await platformRepository.getNextInvoiceNumber(settings.invoice_prefix));

    return platformRepository.createInvoice({
      ...payload,
      currency:
        payload.currency?.trim().toUpperCase() || settings.default_currency,
      invoice_number: invoiceNumber,
      issued_at: issuedAt.toISOString(),
      due_at: dueAt.toISOString(),
    });
  }

  async updateInvoice(invoiceId, payload) {
    const invoice = await platformRepository.updateInvoice(invoiceId, payload);

    if (!invoice) {
      throw new ApiError("Platform faturası bulunamadı.", 404);
    }

    return invoice;
  }

  async updateInvoiceStatus(invoiceId, status) {
    const invoice = await platformRepository.updateInvoiceStatus(
      invoiceId,
      status,
    );

    if (!invoice) {
      throw new ApiError("Platform faturası bulunamadı.", 404);
    }

    // Fatura ödendiyse ve bir subscription'a bağlıysa
    // past_due aboneliği otomatik renew et.
    if (status === "paid" && invoice.subscription_id) {
      const subscription = await platformRepository.getSubscriptionById(
        invoice.subscription_id,
      );

      if (subscription && subscription.status === "past_due") {
        await this.renewSubscription(subscription.id, {});
      }
    }

    return invoice;
  }

  async getAuditLogs(filters = {}) {
    return platformRepository.getAuditLogs(filters);
  }

  async getEnterpriseRequests(filters = {}) {
    return platformRepository.getEnterpriseRequests(filters);
  }

  async updateEnterpriseRequestStatus(requestId, status) {
    if (!requestId) {
      throw new ApiError("Enterprise talep kimliği gerekli.", 400);
    }

    const allowedStatuses = ["pending", "contacted", "approved", "rejected"];

    const normalizedStatus = status?.trim().toLowerCase();

    if (!allowedStatuses.includes(normalizedStatus)) {
      throw new ApiError("Geçersiz Enterprise talep durumu.", 400);
    }

    const request = await platformRepository.updateEnterpriseRequestStatus(
      requestId,
      normalizedStatus,
    );

    if (!request) {
      throw new ApiError("Enterprise talebi bulunamadı.", 404);
    }

    return request;
  }

  async getSettings() {
    const settings = await platformRepository.getSettings();

    if (!settings) {
      throw new ApiError("Platform ayarları bulunamadı.", 404);
    }

    return settings;
  }

  async updateSettings(settingsId, payload) {
    const settings = await platformRepository.updateSettings(
      settingsId,
      payload,
    );

    if (!settings) {
      throw new ApiError("Platform ayarları bulunamadı.", 404);
    }

    return settings;
  }

  async createEnterpriseContract(payload = {}) {
    const {
      company_id,
      enterprise_request_id,
      subscription_id = null,
      price_monthly,
      currency = "TRY",
      max_users = null,
      max_teams = null,
      max_customers = null,
      max_leads = null,
      starts_at = null,
      ends_at = null,
      notes = null,
    } = payload;

    if (!company_id) {
      throw new ApiError("Şirket seçilmelidir.", 400);
    }

    if (!enterprise_request_id) {
      throw new ApiError("Enterprise talebi seçilmelidir.", 400);
    }

    if (
      price_monthly === null ||
      price_monthly === undefined ||
      Number(price_monthly) < 0
    ) {
      throw new ApiError("Geçerli bir aylık fiyat girilmelidir.", 400);
    }

    const limitFields = {
      max_users,
      max_teams,
      max_customers,
      max_leads,
    };

    for (const [key, value] of Object.entries(limitFields)) {
      if (
        value !== null &&
        value !== undefined &&
        (!Number.isInteger(Number(value)) || Number(value) < 0)
      ) {
        throw new ApiError(`${key} geçerli bir limit olmalıdır.`, 400);
      }
    }

    if (starts_at && ends_at) {
      const startDate = new Date(starts_at);
      const endDate = new Date(ends_at);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
      ) {
        throw new ApiError("Geçersiz sözleşme tarihi.", 400);
      }

      if (endDate <= startDate) {
        throw new ApiError(
          "Sözleşme bitiş tarihi başlangıç tarihinden sonra olmalıdır.",
          400,
        );
      }
    }

    return platformRepository.createEnterpriseContract({
      company_id,
      enterprise_request_id,
      subscription_id,
      price_monthly: Number(price_monthly),
      currency: String(currency || "TRY")
        .trim()
        .toUpperCase(),
      max_users:
        max_users === null || max_users === undefined
          ? null
          : Number(max_users),
      max_teams:
        max_teams === null || max_teams === undefined
          ? null
          : Number(max_teams),
      max_customers:
        max_customers === null || max_customers === undefined
          ? null
          : Number(max_customers),
      max_leads:
        max_leads === null || max_leads === undefined
          ? null
          : Number(max_leads),
      starts_at,
      ends_at,
      notes: notes?.trim() || null,
    });
  }

  async activateEnterpriseContract(contractId) {
    if (!contractId) {
      throw new ApiError("Enterprise sözleşme kimliği gerekli.", 400);
    }

    // 1. Sözleşmeyi bul
    const contract =
      await platformRepository.getEnterpriseContractById(contractId);

    if (!contract) {
      throw new ApiError("Enterprise sözleşmesi bulunamadı.", 404);
    }

    // 2. Sadece draft sözleşme aktive edilebilir
    if (contract.status !== "draft") {
      throw new ApiError(
        "Sadece taslak Enterprise sözleşmeleri etkinleştirilebilir.",
        409,
      );
    }

    const existingActiveContract =
      await platformRepository.getActiveEnterpriseContractByCompanyId(
        contract.company_id,
      );

    if (existingActiveContract && existingActiveContract.id !== contract.id) {
      throw new ApiError(
        "Bu şirketin zaten aktif bir Enterprise sözleşmesi bulunuyor.",
        409,
      );
    }

    // 3. Enterprise planını bul
    const enterprisePlan = await platformRepository.getEnterprisePlan();

    if (!enterprisePlan) {
      throw new ApiError("Aktif Enterprise planı bulunamadı.", 404);
    }

    // 4. Şirketin aktif aboneliğini bul
    const subscription =
      await platformRepository.getActiveSubscriptionByCompany(
        contract.company_id,
      );

    if (!subscription) {
      throw new ApiError("Şirketin aktif aboneliği bulunamadı.", 404);
    }

    const previousPlan = await platformRepository.getPlanById(
      subscription.plan_id,
    );

    if (!previousPlan) {
      throw new ApiError("Şirketin mevcut abonelik planı bulunamadı.", 404);
    }

    await platformRepository.updateEnterpriseContractPreviousPlan(
      contract.id,
      previousPlan.id,
      previousPlan.code,
    );

    // 5. Aktif aboneliği Enterprise planına geçir
    const updatedSubscription =
      await platformRepository.activateEnterpriseSubscription(
        subscription.id,
        enterprisePlan.id,
      );

    if (!updatedSubscription) {
      throw new ApiError("Abonelik Enterprise planına geçirilemedi.", 500);
    }

    // 6. companies.plan alanını senkronize et
    const company = await platformRepository.updateCompanyPlan(
      contract.company_id,
      enterprisePlan.code,
    );

    if (!company) {
      throw new ApiError("Şirket planı Enterprise olarak güncellenemedi.", 500);
    }

    // 7. Enterprise sözleşmesini aktif hale getir
    const activeContract = await platformRepository.activateEnterpriseContract(
      contract.id,
      subscription.id,
    );

    if (!activeContract) {
      throw new ApiError("Enterprise sözleşmesi etkinleştirilemedi.", 500);
    }

    // 8. Bağlı Enterprise talebini onayla
    if (contract.enterprise_request_id) {
      await platformRepository.updateEnterpriseRequestStatus(
        contract.enterprise_request_id,
        "approved",
      );
    }

    return {
      type: "enterprise_activated",

      contract: activeContract,

      subscription: updatedSubscription,

      company,

      plan: enterprisePlan,
    };
  }

  async cancelEnterpriseContract(contractId) {
    if (!contractId) {
      throw new ApiError("Enterprise sözleşme kimliği gerekli.", 400);
    }

    // 1. Sözleşmeyi bul
    const contract =
      await platformRepository.getEnterpriseContractById(contractId);

    if (!contract) {
      throw new ApiError("Enterprise sözleşmesi bulunamadı.", 404);
    }

    // 2. Sadece aktif sözleşmeler sonlandırılabilir
    if (contract.status !== "active") {
      throw new ApiError(
        "Sadece aktif Enterprise sözleşmeleri sonlandırılabilir.",
        409,
      );
    }

    // 3. Sözleşmeyi iptal et
    const cancelledContract =
      await platformRepository.cancelEnterpriseContract(contractId);

    if (!cancelledContract) {
      throw new ApiError("Enterprise sözleşmesi sonlandırılamadı.", 500);
    }

    return {
      type: "enterprise_cancelled",
      contract: cancelledContract,
    };
  }

  async cancelEnterpriseContract(contractId) {
    if (!contractId) {
      throw new ApiError("Enterprise sözleşme kimliği gerekli.", 400);
    }

    // 1. Sözleşmeyi bul
    const contract =
      await platformRepository.getEnterpriseContractById(contractId);

    if (!contract) {
      throw new ApiError("Enterprise sözleşmesi bulunamadı.", 404);
    }

    // 2. Sadece aktif sözleşmeler sonlandırılabilir
    if (contract.status !== "active") {
      throw new ApiError(
        "Sadece aktif Enterprise sözleşmeleri sonlandırılabilir.",
        409,
      );
    }

    // 3. Önceki plan bilgisi olmalı
    if (!contract.previous_plan_id || !contract.previous_plan_code) {
      throw new ApiError(
        "Enterprise sözleşmesinin önceki plan bilgisi bulunamadı.",
        409,
      );
    }

    // 4. Bağlı subscription'ı bul
    let subscription = null;

    if (contract.subscription_id) {
      subscription = await platformRepository.getSubscriptionById(
        contract.subscription_id,
      );
    }

    if (!subscription) {
      subscription = await platformRepository.getActiveSubscriptionByCompany(
        contract.company_id,
      );
    }

    if (!subscription) {
      throw new ApiError("Şirketin aktif aboneliği bulunamadı.", 404);
    }

    // 5. Subscription'ı Enterprise öncesindeki plana geri döndür
    const restoredSubscription =
      await platformRepository.restoreSubscriptionPlan(
        subscription.id,
        contract.previous_plan_id,
      );

    if (!restoredSubscription) {
      throw new ApiError("Abonelik önceki plana geri döndürülemedi.", 500);
    }

    // 6. companies.plan alanını eski planla senkronize et
    const company = await platformRepository.updateCompanyPlan(
      contract.company_id,
      contract.previous_plan_code,
    );

    if (!company) {
      throw new ApiError("Şirket önceki planına geri döndürülemedi.", 500);
    }

    // 7. Enterprise sözleşmesini sonlandır
    const cancelledContract = await platformRepository.cancelEnterpriseContract(
      contract.id,
    );

    if (!cancelledContract) {
      throw new ApiError("Enterprise sözleşmesi sonlandırılamadı.", 500);
    }

    return {
      type: "enterprise_cancelled",
      contract: cancelledContract,
      subscription: restoredSubscription,
      company,
      restored_plan: {
        id: contract.previous_plan_id,
        code: contract.previous_plan_code,
      },
    };
  }

  async getEnterpriseContractByRequestId(requestId) {
    if (!requestId) {
      throw new ApiError("Enterprise talep kimliği gerekli.", 400);
    }

    return platformRepository.getEnterpriseContractByRequestId(requestId);
  }

  async syncEnterpriseContractLifecycle() {
    const expiredContracts =
      await platformRepository.expireEnterpriseContracts();

    const results = {
      expired: 0,
      restored: 0,
      skipped: 0,
    };

    for (const contract of expiredContracts) {
      results.expired += 1;

      if (
        !contract.subscription_id ||
        !contract.previous_plan_id ||
        !contract.previous_plan_code
      ) {
        results.skipped += 1;
        continue;
      }

      const subscription = await platformRepository.getSubscriptionById(
        contract.subscription_id,
      );

      if (!subscription) {
        results.skipped += 1;
        continue;
      }

      await platformRepository.restoreSubscriptionPlan(
        subscription.id,
        contract.previous_plan_id,
      );

      await platformRepository.updateCompanyPlan(
        contract.company_id,
        contract.previous_plan_code,
      );

      results.restored += 1;
    }

    return results;
  }
}

export default new PlatformService();
