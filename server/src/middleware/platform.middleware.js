import supabase from "../config/supabase.js";

class PlatformMiddleware {
  async requireSuperAdmin(req, res, next) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          message: "Yetkisiz erişim.",
        });
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          company_id,
          role_id,
          platform_role,
          status
        `,
        )
        .eq("id", req.user.id)
        .maybeSingle();

      if (error) {
        return res.status(403).json({
          success: false,
          message: error.message,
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

      if (profile.platform_role !== "SUPER_ADMIN") {
        return res.status(403).json({
          success: false,
          message: "Platform erişimi reddedildi.",
        });
      }

      req.profile = profile;
      req.isPlatformAdmin = true;

      next();
    } catch (error) {
      console.error("PLATFORM MIDDLEWARE ERROR:", error.message);

      return res.status(500).json({
        success: false,
        message: "Platform erişim kontrolü başarısız oldu.",
      });
    }
  }
}

export default new PlatformMiddleware();

