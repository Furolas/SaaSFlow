import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class AuditController {
  getAll = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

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
      profileId: req.query.profileId?.trim() || "",
      createdFrom: req.query.createdFrom?.trim() || "",
      createdTo: req.query.createdTo?.trim() || "",
      sortOrder,
    };

    const result = await auditService.getLogsByCompany(companyId, filters);

    return res.json(
      ApiResponse.success("Denetim kayıtları başarıyla alındı", result),
    );
  });

  getById = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const log = await auditService.getLogById(companyId, req.params.id);

    return res.json(ApiResponse.success("Denetim kaydı başarıyla alındı", log));
  });
}

export default new AuditController();

