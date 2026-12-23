import authService from "../services/auth.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class AuthController {
  register = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new ApiError("E-posta ve şifre zorunludur.", 400);
    }

    const user = await authService.register(email, password);

    return res.status(201).json(
      ApiResponse.success("Kullanıcı başarıyla oluşturuldu", {
        id: user.id,
        email: user.email,
      }),
    );
  });

  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new ApiError("E-posta ve şifre zorunludur.", 400);
    }

    const session = await authService.login(email, password);

    return res.status(200).json(
      ApiResponse.success("Giriş başarılı", {
        access_token: session.session.access_token,
        refresh_token: session.session.refresh_token,
        user: {
          id: session.user.id,
          email: session.user.email,
          profile: session.profile,
        },
      }),
    );
  });

  me = asyncHandler(async (req, res) => {
    const context = await authService.me(req.user.id);

    return res.status(200).json(
      ApiResponse.success("Kullanıcı başarıyla alındı", {
        user: {
          id: req.user.id,
          email: req.user.email,
        },
        profile: context.profile,
        permissions: context.permissions,
      }),
    );
  });

  updateProfile = asyncHandler(async (req, res) => {
    const { full_name, phone, job_title } = req.body || {};

    const profile = await authService.updateProfile(req.user.id, {
      full_name,
      phone,
      job_title,
    });

    return res.status(200).json(
      ApiResponse.success("Profil başarıyla güncellendi", {
        profile,
      }),
    );
  });

  changePassword = asyncHandler(async (req, res) => {
    const { current_password, new_password } = req.body || {};

    if (!current_password || !new_password) {
      throw new ApiError("Mevcut şifre ve yeni şifre zorunludur.", 400);
    }

    if (new_password.length < 8) {
      throw new ApiError("Yeni şifre en az 8 karakter olmalıdır.", 400);
    }

    await authService.changePassword(req.user, {
      current_password,
      new_password,
    });

    return res
      .status(200)
      .json(ApiResponse.success("Şifre başarıyla değiştirildi"));
  });
}

export default new AuthController();
