import customerService from "../services/customer.service.js";
import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

class CustomerController {
  /**
   * Şirketin müşterileri
   */
  getCustomers = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const search = req.query.search || "";
    const sort = req.query.sort || "created_at";
    const order = req.query.order || "desc";
    const lead = req.query.lead || "all";
    const city = req.query.city || "";
    const country = req.query.country || "";

    const result = await customerService.getCustomers(
      companyId,
      page,
      limit,
      search,
      sort,
      order,
      lead,
      city,
      country,
    );

    return res.status(200).json({
      success: true,
      message: "Müşteriler başarıyla alındı.",
      data: result.data,
      pagination: result.pagination,
    });
  });

  /**
   * ID ile müşteri getir
   */
  getCustomerById = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const customer = await customerService.getCustomerById(
      req.params.id,
      companyId,
    );

    return res.status(200).json({
      success: true,
      message: "Müşteri başarıyla alındı.",
      data: customer,
    });
  });

  /**
   * Yeni müşteri oluştur
   */
  createCustomer = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const customer = await customerService.createCustomer(
      req.body,
      req.profile,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "CREATE",
      entity: "CUSTOMER",
      entityId: customer.id,
      newValues: customer,
      metadata: {
        message: "Müşteri oluşturuldu.",
        customer_id: customer.id,
        customer_name:
          customer.name || customer.full_name || customer.company_name || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(201).json({
      success: true,
      message: "Müşteri başarıyla oluşturuldu.",
      data: customer,
    });
  });

  /**
   * Güncelle
   */
  updateCustomer = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const oldCustomer = await customerService.getCustomerById(
      req.params.id,
      companyId,
    );

    const customer = await customerService.updateCustomer(
      req.params.id,
      req.body,
      companyId,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "UPDATE",
      entity: "CUSTOMER",
      entityId: customer.id,
      oldValues: oldCustomer,
      newValues: customer,
      metadata: {
        message: "Müşteri güncellendi.",
        customer_id: customer.id,
        customer_name:
          customer.name || customer.full_name || customer.company_name || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Müşteri başarıyla güncellendi.",
      data: customer,
    });
  });

  /**
   * Sil
   */
  deleteCustomer = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const oldCustomer = await customerService.getCustomerById(
      req.params.id,
      companyId,
    );

    const deletedCustomer = await customerService.deleteCustomer(
      req.params.id,
      companyId,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "DELETE",
      entity: "CUSTOMER",
      entityId: req.params.id,
      oldValues: oldCustomer,
      newValues: deletedCustomer || null,
      metadata: {
        message: "Müşteri silindi.",
        customer_id: req.params.id,
        customer_name:
          oldCustomer?.name ||
          oldCustomer?.full_name ||
          oldCustomer?.company_name ||
          null,
        delete_type: "soft_delete",
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(200).json({
      success: true,
      message: "Müşteri başarıyla silindi.",
      data: deletedCustomer || null,
    });
  });

  getCities = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const cities = await customerService.getCities(companyId);

    return res.json({
      success: true,
      data: cities,
    });
  });

  getCountries = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const countries = await customerService.getCountries(companyId);

    return res.json({
      success: true,
      data: countries,
    });
  });

  /**
   * Filtre seçenekleri
   */
  getFilters = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const filters = await customerService.getFilters(companyId);

    return res.status(200).json({
      success: true,
      data: filters,
    });
  });

  searchCustomers = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const search = req.query.search || "";

    const customers = await customerService.searchCustomers(companyId, search);

    return res.json({
      success: true,
      data: customers,
    });
  });
}

export default new CustomerController();

