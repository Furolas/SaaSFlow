import supabase from "../config/supabase.js";

const permissionMiddleware = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          message: "Yetkisiz erişim.",
        });
      }

      // Çalışanın profil, platform rolü ve tenant rolü
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select(
          `
          id,
          company_id,
          role_id,
          platform_role,
          status,
          role:roles (
            id,
            code,
            name
          )
        `,
        )
        .eq("id", req.user.id)
        .maybeSingle();

      if (profileError) {
        return res.status(403).json({
          success: false,
          message: profileError.message,
        });
      }

      if (!profile) {
        return res.status(403).json({
          success: false,
          message: "Kullanıcı profili bulunamadı.",
        });
      }

      if (profile.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "Kullanıcı hesabı aktif değil.",
        });
      }

      /*
       * Bu middleware TENANT yetkileri içindir.
       *
       * SUPER_ADMIN platform route'larında
       * platformMiddleware kullanacak.
       */
      if (!profile.company_id) {
        return res.status(403).json({
          success: false,
          message: "Kullanıcı bir şirkete atanmadı.",
        });
      }

      if (!profile.role_id) {
        return res.status(403).json({
          success: false,
          message: "Kullanıcı rolü bulunamadı.",
        });
      }

      const { data: rolePermissions, error: rolePermissionError } =
        await supabase
          .from("role_permissions")
          .select("permission_id")
          .eq("role_id", profile.role_id);

      if (rolePermissionError) {
        return res.status(403).json({
          success: false,
          message: rolePermissionError.message,
        });
      }

      const permissionIds = (rolePermissions ?? [])
        .map((item) => item.permission_id)
        .filter(Boolean);

      if (!permissionIds.length) {
        return res.status(403).json({
          success: false,
          message: "Bu role atanmış yetki bulunmuyor.",
        });
      }

      const { data: permissions, error: permissionError } = await supabase
        .from("permissions")
        .select("id, code, name")
        .in("id", permissionIds);

      if (permissionError) {
        return res.status(403).json({
          success: false,
          message: permissionError.message,
        });
      }

      const permissionNames = (permissions ?? [])
        .map((permission) => permission.code || permission.name)
        .filter(Boolean);

      const hasPermission = permissionNames.includes(requiredPermission);

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "Bu işlemi yapmak için yetkiniz yok.",
        });
      }

      req.profile = profile;
      req.permissions = permissionNames;

      next();
    } catch (error) {
      console.error("PERMISSION MIDDLEWARE ERROR:", error.message);

      return res.status(500).json({
        success: false,
        message: "Yetki kontrolü başarısız oldu.",
      });
    }
  };
};

export default permissionMiddleware;

