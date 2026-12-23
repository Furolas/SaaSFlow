import userService from "../services/user.service.js";
import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class UserController {
  getAll = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Sınır 1 ile 100 arasında olmalıdır.", 400);
    }

    const allowedSortFields = [
      "full_name",
      "email",
      "created_at",
      "last_login_at",
    ];

    const sortBy = req.query.sortBy?.trim() || "created_at";
    const sortOrder = req.query.sortOrder?.trim().toLowerCase() || "desc";

    if (!allowedSortFields.includes(sortBy)) {
      throw new ApiError("Geçersiz sıralama alanı.", 400);
    }

    if (!["asc", "desc"].includes(sortOrder)) {
      throw new ApiError("Sıralama düzeni asc veya desc olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      status: req.query.status?.trim() || "",
      roleCode: req.query.role?.trim().toUpperCase() || "",
      sortBy,
      sortOrder,
      createdFrom: req.query.createdFrom?.trim() || "",
      createdTo: req.query.createdTo?.trim() || "",
    };

    const result = await userService.getAllByCompany(companyId, filters);

    return res.json(ApiResponse.success("Kullanıcılar başarıyla alındı.", result));
  });

  create = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const user = await userService.createUser(
      companyId,
      req.user.id,
      req.profile.role.code,
      req.body,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "CREATE",
      entity: "USER",
      entityId: user.id,
      newValues: {
        id: user.id,
        email: user.email,
        full_name: req.body.full_name || null,
        role_code: req.body.role_code || null,
        phone: req.body.phone || null,
        job_title: req.body.job_title || null,
        employee_no: req.body.employee_no || null,
      },
      metadata: {
        message: "Çalışan oluşturuldu.",
        created_user_id: user.id,
        created_user_email: user.email,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(201).json(
      ApiResponse.success("Kullanıcı başarıyla oluşturuldu.", {
        id: user.id,
        email: user.email,
      }),
    );
  });

  getById = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const user = await userService.getById(companyId, req.params.id);

    return res.json(ApiResponse.success("Kullanıcı başarıyla alındı.", user));
  });

  update = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const oldUser = await userService.getById(companyId, req.params.id);

    const updatedUser = await userService.updateUser(
      companyId,
      req.user.id,
      req.profile.role.code,
      req.params.id,
      req.body,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "UPDATE",
      entity: "USER",
      entityId: updatedUser.id,
      oldValues: oldUser,
      newValues: updatedUser,
      metadata: {
        message: "Çalışan güncellendi.",
        updated_user_id: updatedUser.id,
        updated_user_name: updatedUser.full_name || updatedUser.email || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Kullanıcı başarıyla güncellendi.", updatedUser),
    );
  });

  updateStatus = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const oldUser = await userService.getById(companyId, req.params.id);

    const updatedUser = await userService.updateUserStatus(
      companyId,
      req.user.id,
      req.profile.role.code,
      req.params.id,
      req.body.status,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "STATUS_UPDATE",
      entity: "USER",
      entityId: updatedUser.id,
      oldValues: {
        status: oldUser.status,
      },
      newValues: {
        status: updatedUser.status,
      },
      metadata: {
        message: "Çalışan durumu güncellendi.",
        updated_user_id: updatedUser.id,
        previous_status: oldUser.status,
        new_status: updatedUser.status,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Kullanıcı durumu başarıyla güncellendi.", updatedUser),
    );
  });

  delete = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const oldUser = await userService.getById(companyId, req.params.id);

    const deletedUser = await userService.deleteUser(
      companyId,
      req.user.id,
      req.profile.role.code,
      req.params.id,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "DELETE",
      entity: "USER",
      entityId: deletedUser.id,
      oldValues: oldUser,
      newValues: deletedUser,
      metadata: {
        message: "Çalışan silindi.",
        deleted_user_id: deletedUser.id,
        deleted_user_name: deletedUser.full_name || deletedUser.email || null,
        delete_type: "soft_delete",
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Kullanıcı başarıyla silindi.", deletedUser),
    );
  });

  getDeleted = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) || page < 1) {
      throw new ApiError("Sayfa pozitif bir tamsayı olmalıdır.", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError("Limit 1 ile 100 arasında olmalıdır.", 400);
    }

    const sortOrder = req.query.sortOrder?.trim().toLowerCase() || "desc";

    if (!["asc", "desc"].includes(sortOrder)) {
      throw new ApiError("Sıralama düzeni artan veya azalan olmalıdır.", 400);
    }

    const filters = {
      page,
      limit,
      search: req.query.search?.trim() || "",
      roleCode: req.query.role?.trim().toUpperCase() || "",
      sortBy: req.query.sortBy?.trim() || "deleted_at",
      sortOrder,
    };

    const result = await userService.getDeletedUsers(companyId, filters);

    return res.json(
      ApiResponse.success("Silinmiş kullanıcılar başarıyla getirildi.", result),
    );
  });

  restore = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError("Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.", 403);
    }

    const restoredUser = await userService.restoreUser(
      companyId,
      req.params.id,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "RESTORE",
      entity: "USER",
      entityId: restoredUser.id,
      newValues: restoredUser,
      metadata: {
        message: "Çalışan geri yüklendi.",
        restored_user_id: restoredUser.id,
        restored_user_name:
          restoredUser.full_name || restoredUser.email || null,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Kullanıcı başarıyla geri yüklendi.", restoredUser),
    );
  });
}

export default new UserController();
