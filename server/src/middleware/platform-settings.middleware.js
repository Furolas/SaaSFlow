import supabase from "../config/supabase.js";
import ApiError from "../utils/ApiError.js";

class PlatformSettingsMiddleware {
  checkMaintenance = async (req, res, next) => {
    const { data, error } = await supabase
      .from("platform_settings")
      .select("maintenance_mode")
      .limit(1)
      .maybeSingle();

    if (error) {
      return next(error);
    }

    if (data?.maintenance_mode) {
      throw new ApiError("Platform şu anda bakımda.", 503);
    }

    next();
  };

  checkRegistration = async (req, res, next) => {
  const { data, error } = await supabase
    .from("platform_settings")
    .select("allow_new_registrations")
    .limit(1)
    .maybeSingle();

  if (error) {
    return next(error);
  }

  if (data?.allow_new_registrations === false) {
    throw new ApiError(
      "New registrations are currently disabled.",
      403,
    );
  }

  next();
};
}

export default new PlatformSettingsMiddleware();

