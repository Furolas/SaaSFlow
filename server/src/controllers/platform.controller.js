import platformService from "../services/platform.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class PlatformController {
  me = asyncHandler(async (req, res) => {
    const profile = await platformService.me(req.user.id);

    return res.json(
      ApiResponse.success("Platform profili başarıyla alındı.", profile),
    );
  });

  dashboard = asyncHandler(async (req, res) => {
    const stats = await platformService.getDashboardStats();

    return res.json(
      ApiResponse.success("Platform panel verileri başarıyla alındı.", stats),
    );
  });

  companies = asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      status: req.query.status?.trim() || "",
      plan: req.query.plan?.trim() || "",
      sortBy: req.query.sortBy?.trim() || "created_at",
      sortOrder: req.query.sortOrder?.trim().toLowerCase() || "desc",
    };

    const result = await platformService.getCompanies(filters);

    return res.json(
      ApiResponse.success("Platform şirketleri başarıyla alındı.", result),
    );
  });

  companyDetail = asyncHandler(async (req, res) => {
    const result = await platformService.getCompanyById(req.params.id);

    return res.json(
      ApiResponse.success("Platform şirketi başarıyla alındı.", result),
    );
  });

  dashboardActivity = asyncHandler(async (req, res) => {
    const days = Number(req.query.days ?? 30);

    const activity = await platformService.getDashboardActivity(days);

    return res.json(
      ApiResponse.success(
        "Platform panel aktivitesi başarıyla alındı.",
        activity,
      ),
    );
  });

  dashboardRecent = asyncHandler(async (req, res) => {
    const data = await platformService.getRecentDashboardData();

    return res.json(
      ApiResponse.success(
        "Platform son panel verileri başarıyla alındı.",
        data,
      ),
    );
  });

  plans = asyncHandler(async (req, res) => {
    const plans = await platformService.getPlans();

    return res.json(
      ApiResponse.success("Platform planları başarıyla alındı.", plans),
    );
  });

  createPlan = asyncHandler(async (req, res) => {
    const plan = await platformService.createPlan(req.body);

    return res
      .status(201)
      .json(ApiResponse.success("Platform planı başarıyla oluşturuldu.", plan));
  });

  updatePlan = asyncHandler(async (req, res) => {
    const plan = await platformService.updatePlan(req.params.id, req.body);

    return res.json(
      ApiResponse.success("Platform planı başarıyla güncellendi.", plan),
    );
  });

  updatePlanStatus = asyncHandler(async (req, res) => {
    const plan = await platformService.updatePlanStatus(
      req.params.id,
      req.body.status,
    );

    return res.json(
      ApiResponse.success("Platform plan durumu başarıyla güncellendi.", plan),
    );
  });

  deletePlan = asyncHandler(async (req, res) => {
    await platformService.deletePlan(req.params.id);

    return res.json(
      ApiResponse.success("Platform planı başarıyla silindi."),
    );
  });

  subscriptions = asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      status: req.query.status?.trim() || "",
      planId: req.query.planId?.trim() || "",
    };

    const result = await platformService.getSubscriptions(filters);

    return res.json(
      ApiResponse.success("Platform abonelikleri başarıyla alındı.", result),
    );
  });

  createSubscription = asyncHandler(async (req, res) => {
    const subscription = await platformService.createSubscription(req.body);

    return res
      .status(201)
      .json(
        ApiResponse.success(
          "Platform aboneliği başarıyla oluşturuldu.",
          subscription,
        ),
      );
  });

  updateSubscription = asyncHandler(async (req, res) => {
    const subscription = await platformService.updateSubscription(
      req.params.id,
      req.body,
    );

    return res.json(
      ApiResponse.success(
        "Platform aboneliği başarıyla güncellendi.",
        subscription,
      ),
    );
  });

  renewSubscription = asyncHandler(async (req, res) => {
    const subscription = await platformService.renewSubscription(
      req.params.id,
      req.body,
    );

    return res.json(
      ApiResponse.success(
        "Platform aboneliği başarıyla yenilendi.",
        subscription,
      ),
    );
  });

  cancelSubscription = asyncHandler(async (req, res) => {
    const subscription = await platformService.cancelSubscription(
      req.params.id,
      req.body?.cancel_at ?? null,
    );

    return res.json(
      ApiResponse.success(
        "Platform aboneliği başarıyla iptal edildi.",
        subscription,
      ),
    );
  });

  quotas = asyncHandler(async (req, res) => {
    const quotas = await platformService.getQuotas();

    return res.json(
      ApiResponse.success("Platform kotaları başarıyla alındı.", quotas),
    );
  });

  generateRecurringInvoices = asyncHandler(async (req, res) => {
    const result = await platformService.generateRecurringInvoices();

    return res.json(
      ApiResponse.success("Periyodik faturalar başarıyla oluşturuldu.", result),
    );
  });

  invoices = asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      status: req.query.status?.trim() || "",
      companyId: req.query.companyId?.trim() || "",
    };

    const result = await platformService.getInvoices(filters);

    return res.json(
      ApiResponse.success("Platform faturaları başarıyla alındı.", result),
    );
  });

  createInvoice = asyncHandler(async (req, res) => {
    const invoice = await platformService.createInvoice(req.body);

    return res
      .status(201)
      .json(
        ApiResponse.success(
          "Platform faturası başarıyla oluşturuldu.",
          invoice,
        ),
      );
  });

  updateInvoice = asyncHandler(async (req, res) => {
    const invoice = await platformService.updateInvoice(
      req.params.id,
      req.body,
    );

    return res.json(
      ApiResponse.success("Platform faturası başarıyla güncellendi.", invoice),
    );
  });

  updateInvoiceStatus = asyncHandler(async (req, res) => {
    const invoice = await platformService.updateInvoiceStatus(
      req.params.id,
      req.body.status,
    );

    return res.json(
      ApiResponse.success(
        "Platform fatura durumu başarıyla güncellendi.",
        invoice,
      ),
    );
  });

  auditLogs = asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const sortOrder = req.query.sortOrder?.trim().toLowerCase() || "desc";

    if (!["asc", "desc"].includes(sortOrder)) {
      throw new ApiError("Sıralama düzeni asc veya desc olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      action: req.query.action?.trim().toUpperCase() || "",
      entity: req.query.entity?.trim().toUpperCase() || "",
      companyId: req.query.companyId?.trim() || "",
      createdFrom: req.query.createdFrom?.trim() || "",
      createdTo: req.query.createdTo?.trim() || "",
      sortOrder,
    };

    const result = await platformService.getAuditLogs(filters);

    return res.json(
      ApiResponse.success(
        "Platform denetim kayıtları başarıyla alındı.",
        result,
      ),
    );
  });

  enterpriseRequests = asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      status: req.query.status?.trim().toLowerCase() || "",
    };

    const result = await platformService.getEnterpriseRequests(filters);

    return res.json(
      ApiResponse.success("Enterprise talepleri başarıyla alındı.", result),
    );
  });

  updateEnterpriseRequestStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!status) {
      throw new ApiError("Enterprise talep durumu zorunludur.", 400);
    }

    const request = await platformService.updateEnterpriseRequestStatus(
      req.params.id,
      status,
    );

    return res.json(
      ApiResponse.success(
        "Enterprise talep durumu başarıyla güncellendi.",
        request,
      ),
    );
  });

  settings = asyncHandler(async (req, res) => {
    const settings = await platformService.getSettings();

    return res.json(
      ApiResponse.success("Platform ayarları başarıyla alındı.", settings),
    );
  });

  updateSettings = asyncHandler(async (req, res) => {
    const currentSettings = await platformService.getSettings();

    const settings = await platformService.updateSettings(
      currentSettings.id,
      req.body,
    );

    return res.json(
      ApiResponse.success("Platform ayarları başarıyla güncellendi.", settings),
    );
  });

  createEnterpriseContract = asyncHandler(async (req, res) => {
    const contract = await platformService.createEnterpriseContract(req.body);

    return res
      .status(201)
      .json(
        ApiResponse.success(
          "Enterprise sözleşmesi başarıyla oluşturuldu.",
          contract,
        ),
      );
  });

  activateEnterpriseContract = asyncHandler(async (req, res) => {
    const result = await platformService.activateEnterpriseContract(
      req.params.id,
    );

    return res.json(
      ApiResponse.success(
        "Enterprise sözleşmesi başarıyla etkinleştirildi.",
        result,
      ),
    );
  });

  getEnterpriseContractByRequestId = asyncHandler(async (req, res) => {
    const contract = await platformService.getEnterpriseContractByRequestId(
      req.params.requestId,
    );

    return res.json(
      ApiResponse.success(
        contract
          ? "Enterprise sözleşmesi başarıyla getirildi."
          : "Bu talebe ait Enterprise sözleşmesi bulunamadı.",
        contract,
      ),
    );
  });

  cancelEnterpriseContract = asyncHandler(async (req, res) => {
    const result = await platformService.cancelEnterpriseContract(
      req.params.id,
    );

    return res.json(
      ApiResponse.success(
        "Enterprise sözleşmesi başarıyla sonlandırıldı.",
        result,
      ),
    );
  });

  syncEnterpriseContractLifecycle = asyncHandler(async (req, res) => {
    const result = await platformService.syncEnterpriseContractLifecycle();

    return res.json(
      ApiResponse.success(
        "Enterprise sözleşme yaşam döngüsü başarıyla çalıştırıldı.",
        result,
      ),
    );
  });
}

export default new PlatformController();
