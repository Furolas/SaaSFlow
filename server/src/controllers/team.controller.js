import teamService from "../services/team.service.js";
import auditService from "../services/audit.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class TeamController {
  getAll = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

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
      sortBy: req.query.sortBy?.trim() || "created_at",
      sortOrder: req.query.sortOrder?.trim() || "desc",
    };

    const result = await teamService.getAllByCompany(companyId, filters);

    return res.json(ApiResponse.success("Takımlar başarıyla alındı", result));
  });

  getMyTeams = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;
    const profileId = req.user?.id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    if (!profileId) {
      throw new ApiError("Kullanıcı profili bulunamadı.", 400);
    }

    const teams = await teamService.getMyTeams(companyId, profileId);

    return res.json(
      ApiResponse.success("Kullanıcının takımları başarıyla alındı.", teams),
    );
  });

  getById = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const team = await teamService.getById(companyId, req.params.id);

    return res.json(ApiResponse.success("Takım başarıyla alındı", team));
  });

  create = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const team = await teamService.createTeam(companyId, req.body);

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "CREATE",
      entity: "TEAM",
      entityId: team.id,
      newValues: team,
      metadata: {
        message: "Takım oluşturuldu.",
        team_name: team.name,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res
      .status(201)
      .json(ApiResponse.success("Takım başarıyla oluşturuldu", team));
  });

  update = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const oldTeam = await teamService.getById(companyId, req.params.id);

    const updatedTeam = await teamService.updateTeam(
      companyId,
      req.params.id,
      req.body,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "UPDATE",
      entity: "TEAM",
      entityId: updatedTeam.id,
      oldValues: oldTeam,
      newValues: updatedTeam,
      metadata: {
        message: "Takım güncellendi.",
        team_name: updatedTeam.name,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Takım başarıyla güncellendi", updatedTeam),
    );
  });

  delete = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const oldTeam = await teamService.getById(companyId, req.params.id);

    const deletedTeam = await teamService.deleteTeam(companyId, req.params.id);

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "DELETE",
      entity: "TEAM",
      entityId: deletedTeam.id,
      oldValues: oldTeam,
      newValues: deletedTeam,
      metadata: {
        message: "Takım silindi.",
        team_name: deletedTeam.name,
        delete_type: "soft_delete",
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Takım başarıyla silindi", deletedTeam),
    );
  });

  getDeleted = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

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
    };

    const result = await teamService.getDeletedTeams(companyId, filters);

    return res.json(
      ApiResponse.success("Silinmiş takımlar başarıyla alındı", result),
    );
  });

  restore = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const restoredTeam = await teamService.restoreTeam(
      companyId,
      req.params.id,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "RESTORE",
      entity: "TEAM",
      entityId: restoredTeam.id,
      newValues: restoredTeam,
      metadata: {
        message: "Takım geri yüklendi.",
        team_name: restoredTeam.name,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Takım başarıyla geri yüklendi", restoredTeam),
    );
  });

  getMembers = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const members = await teamService.getTeamMembers(companyId, req.params.id);

    return res.json(
      ApiResponse.success("Takım üyeleri başarıyla alındı", members),
    );
  });

  addMember = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const member = await teamService.addTeamMember(
      companyId,
      req.params.id,
      req.body.profile_id,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "ADD_MEMBER",
      entity: "TEAM",
      entityId: req.params.id,
      newValues: member,
      metadata: {
        message: "Takıma üye eklendi.",
        added_profile_id: req.body.profile_id,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res
      .status(201)
      .json(ApiResponse.success("Takım üyesi başarıyla eklendi", member));
  });

  removeMember = asyncHandler(async (req, res) => {
    const companyId = req.profile?.company_id;

    if (!companyId) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının herhangi bir şirketi yok.",
        403,
      );
    }

    const removedMember = await teamService.removeTeamMember(
      companyId,
      req.params.id,
      req.params.profileId,
    );

    await auditService.safeCreateLog({
      companyId,
      profileId: req.user.id,
      action: "REMOVE_MEMBER",
      entity: "TEAM",
      entityId: req.params.id,
      oldValues: removedMember,
      metadata: {
        message: "Takımdan üye çıkarıldı.",
        removed_profile_id: req.params.profileId,
      },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    return res.json(
      ApiResponse.success("Takım üyesi başarıyla çıkarıldı", removedMember),
    );
  });
}

export default new TeamController();
