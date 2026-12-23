import { createClient } from "@supabase/supabase-js";

class AuthMiddleware {
  async authenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Yetkilendirme başlığı eksik.",
        });
      }

      if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          success: false,
          message: "Geçersiz yetkilendirme formatı.",
        });
      }

      const token = authHeader.substring(7);

      const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        },
      );

      const { data, error } = await supabase.auth.getUser(token);

      if (error || !data?.user) {
        return res.status(401).json({
          success: false,
          message: error?.message || "Yetkisiz erişim.",
        });
      }

      req.user = data.user;

      next();
    } catch (error) {
      console.error("AUTH MIDDLEWARE ERROR:", error.message);

      return res.status(401).json({
        success: false,
        message: "Yetkisiz erişim.",
      });
    }
  }
}

export default new AuthMiddleware();
