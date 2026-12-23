import crypto from "crypto";

import invitationRepository from "../repositories/invitation.repository.js";
import userRepository from "../repositories/user.repository.js";
import companyService from "./company.service.js";

import ApiError from "../utils/ApiError.js";

class InvitationService {
  async createInvitation(currentUserId, { email, role_code }) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    if (!email) {
      throw new ApiError("E-posta zorunludur.", 400);
    }

    if (!role_code) {
      throw new ApiError("Rol zorunludur.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRoleCode = role_code.trim().toUpperCase();

    const allowedInviteRoles = ["EMPLOYEE", "MANAGER", "VIEWER"];

    if (!allowedInviteRoles.includes(normalizedRoleCode)) {
      throw new ApiError("Bu rol davet ile atanamaz.", 403);
    }

    const role = await userRepository.getRoleByCode(normalizedRoleCode);

    if (!role) {
      throw new ApiError("Rol bulunamadı.", 404);
    }

    const existingInvitation =
      await invitationRepository.getPendingByCompanyAndEmail(
        company.id,
        normalizedEmail,
      );

    if (existingInvitation) {
      throw new ApiError(
        "Bu e-posta için zaten bekleyen bir davet mevcut.",
        400,
      );
    }

    // Kullanıcıya verilecek gerçek token
    const token = crypto.randomBytes(32).toString("hex");

    // DB'ye gerçek token yerine hash kaydediyoruz
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const invitation = await invitationRepository.createInvitation({
      company_id: company.id,
      role_id: role.id,
      email: normalizedEmail,
      token_hash: tokenHash,
      status: "pending",
      invited_by: currentUserId,
      expires_at: expiresAt,
    });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    return {
      invitation,
      invite_url: `${frontendUrl}/register/invite/${token}`,
      expires_at: expiresAt,
    };
  }

  async getInvitationByToken(token) {
    if (!token) {
      throw new ApiError("Davet belirteci zorunludur.", 400);
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invitation = await invitationRepository.findByTokenHash(tokenHash);

    if (!invitation) {
      throw new ApiError("Davet bulunamadı.", 404);
    }

    if (invitation.status !== "pending") {
      throw new ApiError("Davet artık geçerli değil.", 400);
    }

    const now = new Date();
    const expiresAt = new Date(invitation.expires_at);

    if (expiresAt <= now) {
      throw new ApiError("Davetin süresi doldu.", 400);
    }

    return {
      id: invitation.id,
      email: invitation.email,
      expires_at: invitation.expires_at,

      company: invitation.company
        ? {
            id: invitation.company.id,
            name: invitation.company.name,
          }
        : null,

      role: invitation.role
        ? {
            id: invitation.role.id,
            code: invitation.role.code,
            name: invitation.role.name,
          }
        : null,
    };
  }

  async registerWithInvitation(token, { full_name, password }) {
    if (!token) {
      throw new ApiError("Davet belirteci zorunludur.", 400);
    }

    if (!full_name?.trim()) {
      throw new ApiError("Ad soyad zorunludur.", 400);
    }

    if (!password || password.length < 8) {
      throw new ApiError("Şifre en az 8 karakter olmalıdır.", 400);
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invitation = await invitationRepository.findByTokenHash(tokenHash);

    if (!invitation) {
      throw new ApiError("Davet bulunamadı.", 404);
    }

    if (invitation.status !== "pending") {
      throw new ApiError("Davet artık geçerli değil.", 400);
    }

    const now = new Date();
    const expiresAt = new Date(invitation.expires_at);

    if (expiresAt <= now) {
      throw new ApiError("Davetin süresi doldu.", 400);
    }

    let authUser = null;

    try {
      authUser = await userRepository.createAuthUser(
        invitation.email,
        password,
      );
      const profile = await userRepository.updateProfile(authUser.id, {
        company_id: invitation.company_id,
        role_id: invitation.role_id,
        full_name: full_name.trim(),
        email: invitation.email,
        status: "active",
        deleted_at: null,
        updated_at: new Date().toISOString(),
      });

      await invitationRepository.markAccepted(invitation.id);

      return {
        user: {
          id: authUser.id,
          email: invitation.email,
        },
        profile,
        company: invitation.company,
        role: invitation.role,
      };
    } catch (error) {
      if (authUser?.id) {
        try {
          await userRepository.deleteAuthUser(authUser.id);
        } catch (cleanupError) {
          console.error("INVITATION AUTH CLEANUP ERROR:", cleanupError);
        }
      }

      throw error;
    }
  }
}

export default new InvitationService();
