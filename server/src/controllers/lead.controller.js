import leadService from "../services/lead.service.js";
import companyService from "../services/company.service.js";
import leadActivityService from "../services/leadActivity.service.js";
import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class LeadController {
  getAll = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";
    const sort = req.query.sort || "created_at";
    const order = req.query.order || "desc";
    const status = req.query.status || "";
    const source = req.query.source || "";
    const assignedTo = req.query.assignedTo || "";

    const { data, count } = await leadService.getAllByCompany(
      company.id,
      page,
      limit,
      search,
      sort,
      order,
      status,
      source,
      assignedTo,
    );

    return res.status(200).json({
      success: true,
      message: "Potansiyel müşteriler başarıyla alındı",
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: count === 0 ? 0 : Math.ceil(count / limit),
      },
      filters: {
        search,
        sort,
        order,
        status,
        source,
      },
    });
  });

  getPipeline = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const {
      search = "",
      status = "",
      source = "",
      assignedTo = "",
    } = req.query;

    const result = await leadService.getPipelineByCompany(
      company.id,
      search,
      status,
      source,
      assignedTo,
    );

    return res.json(
      ApiResponse.success("Potansiyel müşteri hattı başarıyla alındı.", result),
    );
  });

  create = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    const {
      customer_id,
      estimated_value,
      expected_close_date,
      status,
      source,
      notes,
      assigned_to,
    } = req.body;

    if (!customer_id) {
      throw new ApiError("Müşteri zorunludur.", 400);
    }

    const lead = await leadService.create(req.user.id, {
      customer_id,
      estimated_value,
      expected_close_date,
      status,
      source,
      notes,
      assigned_to,
      created_by: req.user.id,
    });

    await auditService.safeCreateLog({
      companyId: company.id,
      profileId: req.user.id,
      action: "CREATE",
      entity: "LEAD",
      entityId: lead.id,
      newValues: lead,
      metadata: {
        message: "Potansiyel müşteri oluşturuldu.",
        lead_id: lead.id,
        customer_id: lead.customer_id || customer_id,
        status: lead.status || status || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res
      .status(201)
      .json(
        ApiResponse.success("Potansiyel müşteri başarıyla oluşturuldu", lead),
      );
  });

  getById = asyncHandler(async (req, res) => {
    const lead = await leadService.getById(req.user.id, req.params.id);

    return res.json(
      ApiResponse.success("Potansiyel müşteri başarıyla alındı", lead),
    );
  });

  update = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    const oldLead = await leadService.getById(req.user.id, req.params.id);

    const updatedLead = await leadService.updateLead(
      req.params.id,
      req.user.id,
      req.body,
    );

    console.log("LEAD AUDIT TEST");
    console.log("COMPANY:", company.id);
    console.log("OLD LEAD:", oldLead);
    console.log("UPDATED LEAD:", updatedLead);

    await auditService.safeCreateLog({
      companyId: company.id,
      profileId: req.user.id,
      action: "UPDATE",
      entity: "LEAD",
      entityId: updatedLead.id,
      oldValues: oldLead,
      newValues: updatedLead,
      metadata: {
        message: "Potansiyel müşteri güncellendi.",
        lead_id: updatedLead.id,
        previous_status: oldLead.status || null,
        new_status: updatedLead.status || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Potansiyel müşteri başarıyla güncellendi",
      data: updatedLead,
    });
  });

  delete = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    const oldLead = await leadService.getById(req.user.id, req.params.id);

    const deletedLead = await leadService.deleteLead(
      req.params.id,
      req.user.id,
    );

    await auditService.safeCreateLog({
      companyId: company.id,
      profileId: req.user.id,
      action: "DELETE",
      entity: "LEAD",
      entityId: req.params.id,
      oldValues: oldLead,
      newValues:
        deletedLead && typeof deletedLead === "object" ? deletedLead : null,
      metadata: {
        message: "Potansiyel müşteri silindi.",
        lead_id: req.params.id,
        customer_id: oldLead.customer_id || null,
        previous_status: oldLead.status || null,
        delete_type: "soft_delete",
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Potansiyel müşteri başarıyla silindi",
      data: deletedLead && typeof deletedLead === "object" ? deletedLead : null,
    });
  });

  getSources = asyncHandler(async (req, res) => {
    const company = await companyService.getCurrentCompany(req.user.id);

    const data = await leadService.getSources(company.id);

    return res.json(
      ApiResponse.success(
        "Potansiyel müşteri kaynakları başarıyla alındı",
        data,
      ),
    );
  });

  getActivities = asyncHandler(async (req, res) => {
    /*
     * Önce lead'in giriş yapan çalışana ait
     * tenant içerisinde erişilebilir olduğunu doğruluyoruz.
     */
    await leadService.getById(req.user.id, req.params.id);

    const activities = await leadActivityService.getByLead(req.params.id);

    return res.json({
      success: true,
      data: activities,
    });
  });
}

export default new LeadController();
