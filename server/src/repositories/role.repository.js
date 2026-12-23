import supabase from "../config/supabase.js";

class RoleRepository {
  async getAllRoles() {
    const { data, error } = await supabase
      .from("roles")
      .select(
        `
          id,
          code,
          name
        `,
      )
      .order("name", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getAllPermissions() {
    const { data, error } = await supabase
      .from("permissions")
      .select(
        `
          id,
          code,
          name
        `,
      )
      .order("code", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getRoleById(roleId) {
    const { data, error } = await supabase
      .from("roles")
      .select(
        `
          id,
          code,
          name
        `,
      )
      .eq("id", roleId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getRolePermissions(roleId) {
    const { data, error } = await supabase
      .from("role_permissions")
      .select(
        `
          permission_id,
          permission:permissions (
            id,
            code,
            name
          )
        `,
      )
      .eq("role_id", roleId);

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async replaceRolePermissions(roleId, permissionIds) {
    const { error: deleteError } = await supabase
      .from("role_permissions")
      .delete()
      .eq("role_id", roleId);

    if (deleteError) {
      throw deleteError;
    }

    if (!permissionIds.length) {
      return [];
    }

    const rows = permissionIds.map((permissionId) => ({
      role_id: roleId,
      permission_id: permissionId,
    }));

    const { data, error } = await supabase
      .from("role_permissions")
      .insert(rows)
      .select(
        `
        permission_id,
        permission:permissions (
          id,
          code,
          name
        )
      `,
      );

    if (error) {
      throw error;
    }

    return data ?? [];
  }
}

export default new RoleRepository();
