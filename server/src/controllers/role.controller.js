import roleService from "../services/role.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

class RoleController {
  getRoles = asyncHandler(async (req, res) => {
    const roles = await roleService.getRoles();

    return res.json(ApiResponse.success("Roller başarıyla alındı.", roles));
  });

  getPermissions = asyncHandler(async (req, res) => {
    const permissions = await roleService.getPermissions();

    return res.json(
      ApiResponse.success("Yetkiler başarıyla alındı.", permissions),
    );
  });

  getRolePermissions = asyncHandler(async (req, res) => {
    const { roleId } = req.params;

    const result = await roleService.getRolePermissions(roleId);

    return res.json(
      ApiResponse.success("Rol yetkileri başarıyla alındı.", result),
    );
  });
  updateRolePermissions = asyncHandler(async (req, res) => {
    const { roleId } = req.params;
    const { permission_ids } = req.body;

    const actorRoleCode = req.profile?.role?.code;

    if (!actorRoleCode) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının rolü bulunamadı.",
        403,
      );
    }

    const result = await roleService.updateRolePermissions(
      actorRoleCode,
      roleId,
      permission_ids,
    );

    return res.json(
      ApiResponse.success("Rol yetkileri başarıyla güncellendi.", result),
    );
  });
}

export default new RoleController();
