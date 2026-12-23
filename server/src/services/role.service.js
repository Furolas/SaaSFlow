import roleRepository from "../repositories/role.repository.js";
import ApiError from "../utils/ApiError.js";
import { canManageRolePermissions } from "../utils/authorization.util.js";

class RoleService {
  async getRoles() {
    return roleRepository.getAllRoles();
  }

  async getPermissions() {
    return roleRepository.getAllPermissions();
  }

  async getRolePermissions(roleId) {
    if (!roleId) {
      throw new ApiError("Rol kimliği zorunludur.", 400);
    }

    const role = await roleRepository.getRoleById(roleId);

    if (!role) {
      throw new ApiError("Rol bulunamadı.", 404);
    }

    const rolePermissions = await roleRepository.getRolePermissions(roleId);

    return {
      role,
      permissions: rolePermissions
        .map((item) => item.permission)
        .filter(Boolean),
    };
  }

  async updateRolePermissions(actorRoleCode, roleId, permissionIds = []) {
    if (!roleId) {
      throw new ApiError("Rol kimliği zorunludur.", 400);
    }

    const role = await roleRepository.getRoleById(roleId);

    if (!role) {
      throw new ApiError("Rol bulunamadı.", 404);
    }

    if (!canManageRolePermissions(actorRoleCode, role.code)) {
      throw new ApiError("Bu rol için yetkileri yönetemezsiniz.", 403);
    }

    if (!Array.isArray(permissionIds)) {
      throw new ApiError("permission_ids bir dizi olmalıdır.", 400);
    }

    const uniquePermissionIds = [...new Set(permissionIds.filter(Boolean))];

    const allPermissions = await roleRepository.getAllPermissions();

    const validPermissionIds = new Set(
      allPermissions.map((permission) => permission.id),
    );

    const invalidPermissionIds = uniquePermissionIds.filter(
      (permissionId) => !validPermissionIds.has(permissionId),
    );

    if (invalidPermissionIds.length > 0) {
      throw new ApiError("Bir veya daha fazla yetki kimliği geçersiz.", 400);
    }

    const allRoles = await roleRepository.getAllRoles();

    const actorRole = allRoles.find((item) => item.code === actorRoleCode);

    if (!actorRole) {
      throw new ApiError(
        "Kimliği doğrulanmış kullanıcının rolü bulunamadı.",
        403,
      );
    }

    const [actorRolePermissions, currentTargetPermissions] = await Promise.all([
      roleRepository.getRolePermissions(actorRole.id),

      roleRepository.getRolePermissions(roleId),
    ]);

    const actorPermissionIds = new Set(
      actorRolePermissions.map((item) => item.permission_id).filter(Boolean),
    );

    const currentTargetPermissionIds = new Set(
      currentTargetPermissions
        .map((item) => item.permission_id)
        .filter(Boolean),
    );

    /*
     * Actor'ın sahip olmadığı ve target role'de
     * zaten mevcut olan permission'lar korunur.
     *
     * Actor bunları ne ekleyebilir ne kaldırabilir.
     */
    const protectedPermissionIds = [...currentTargetPermissionIds].filter(
      (permissionId) => !actorPermissionIds.has(permissionId),
    );

    /*
     * Actor yalnızca sahip olduğu permission'ları
     * değiştirebilir.
     */
    const requestedActorPermissionIds = uniquePermissionIds.filter(
      (permissionId) => actorPermissionIds.has(permissionId),
    );

    /*
     * Actor'ın sahip olmadığı YENİ permission
     * gönderilmeye çalışılıyor mu?
     */
    const unauthorizedNewPermissionIds = uniquePermissionIds.filter(
      (permissionId) =>
        !actorPermissionIds.has(permissionId) &&
        !currentTargetPermissionIds.has(permissionId),
    );

    if (unauthorizedNewPermissionIds.length > 0) {
      throw new ApiError("Sahip olmadığınız yetkileri atayamazsınız.", 403);
    }

    const finalPermissionIds = [
      ...new Set([...protectedPermissionIds, ...requestedActorPermissionIds]),
    ];

    const rolePermissions = await roleRepository.replaceRolePermissions(
      roleId,
      finalPermissionIds,
    );

    return {
      role,
      permissions: rolePermissions
        .map((item) => item.permission)
        .filter(Boolean),
    };
  }
}

export default new RoleService();
