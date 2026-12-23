import companyService from "../services/company.service.js";
import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

class CompanyController {
  /**
   * Giriş yapan çalışanın şirketini getir
   */
  getCurrentCompany = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Şirket başarıyla alındı.",
      data: company,
    });
  });

  /**
   * ID ile şirket getir
   */
  getCompanyById = asyncHandler(async (req, res) => {
    const currentCompanyId = req.profile?.company_id;

    if (!currentCompanyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    if (req.params.id !== currentCompanyId) {
      throw new ApiError("Başka bir şirkete erişemezsiniz.", 403);
    }

    const company = await companyService.getCompanyById(currentCompanyId);

    return res.status(200).json({
      success: true,
      message: "Şirket başarıyla alındı.",
      data: company,
    });
  });

  /**
   * Yeni şirket oluştur
   */
  createCompany = asyncHandler(async (req, res) => {
    const currentCompanyId = req.profile?.company_id;

    if (!currentCompanyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const company = await companyService.createCompany(req.body);

    await auditService.safeCreateLog({
      companyId: currentCompanyId,
      profileId: req.user.id,
      action: "CREATE",
      entity: "COMPANY",
      entityId: company.id,
      newValues: company,
      metadata: {
        message: "Firma oluşturuldu.",
        company_id: company.id,
        company_name: company.name,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(201).json({
      success: true,
      message: "Şirket başarıyla oluşturuldu.",
      data: company,
    });
  });

  /**
   * Şirket güncelle
   */
  updateCompany = asyncHandler(async (req, res) => {
    const currentCompanyId = req.profile?.company_id;

    if (!currentCompanyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    if (req.params.id !== currentCompanyId) {
      throw new ApiError("Başka bir şirketi güncelleyemezsiniz.", 403);
    }

    const oldCompany = await companyService.getCompanyById(currentCompanyId);

    const company = await companyService.updateCompany(
      currentCompanyId,
      req.body,
    );

    await auditService.safeCreateLog({
      companyId: currentCompanyId,
      profileId: req.user.id,
      action: "UPDATE",
      entity: "COMPANY",
      entityId: company.id,
      oldValues: oldCompany,
      newValues: company,
      metadata: {
        message: "Firma güncellendi.",
        company_id: company.id,
        company_name: company.name,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Şirket başarıyla güncellendi.",
      data: company,
    });
  });

  /**
   * Şirket sil
   */
  deleteCompany = asyncHandler(async (req, res) => {
    const currentCompanyId = req.profile?.company_id;

    if (!currentCompanyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    if (req.params.id !== currentCompanyId) {
      throw new ApiError("Başka bir şirketi silemezsiniz.", 403);
    }

    const oldCompany = await companyService.getCompanyById(currentCompanyId);

    const deletedCompany = await companyService.deleteCompany(currentCompanyId);

    await auditService.safeCreateLog({
      companyId: currentCompanyId,
      profileId: req.user.id,
      action: "DELETE",
      entity: "COMPANY",
      entityId: deletedCompany.id,
      oldValues: oldCompany,
      newValues: deletedCompany,
      metadata: {
        message: "Firma silindi.",
        company_id: deletedCompany.id,
        company_name: deletedCompany.name,
        delete_type: "soft_delete",
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Şirket başarıyla silindi.",
      data: deletedCompany,
    });
  });

  getCompanies = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const companies = await companyService.getCompanies(companyId);

    return res.json({
      success: true,
      data: companies,
    });
  });
}

export default new CompanyController();

