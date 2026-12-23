import supabase from "../config/supabase.js";

const profileMiddleware = async (req, res, next) => {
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
        status,
        deleted_at,
        role:roles (
          id,
          code,
          name
        )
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

    if (profile.deleted_at) {
      return res.status(403).json({
        success: false,
        message: "Kullanıcı hesabı silinmiş.",
      });
    }

    if (profile.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Kullanıcı hesabı aktif değil.",
      });
    }

    if (!profile.company_id) {
      return res.status(403).json({
        success: false,
        message: "Kullanıcı bir şirkete atanmadı.",
      });
    }

    req.profile = profile;

    next();
  } catch (error) {
    console.error("PROFILE MIDDLEWARE ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Profil kontrolü başarısız oldu.",
    });
  }
};

export default profileMiddleware;

