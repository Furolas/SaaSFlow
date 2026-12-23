import supabase from "../config/supabase.js";
import userRepository from "../repositories/user.repository.js";
import ApiError from "../utils/ApiError.js";
import quotaService from "./quota.service.js";
import notificationService from "./notification.service.js";
import {
  canAssignRole,
  canChangeUserStatus,
  canDeleteUser,
  canUpdateUser,
} from "../utils/authorization.util.js";

class UserService {
  async getAllByCompany(companyId, filters) {
    return await userRepository.getAllByCompany(companyId, filters);
  }

  async createUser(companyId, currentUserId, actorRoleCode, userData) {
    const {
      email,
      password,
      full_name,
      role_code,
      phone,
      job_title,
      employee_no,
    } = userData;

    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    await quotaService.assertUserLimit(companyId);

    if (!canAssignRole(actorRoleCode, role_code)) {
      throw new ApiError("Bu rolü atayamazsınız.", 403);
    }

    const role = await userRepository.getRoleByCode(role_code);

    if (!role) {
      throw new ApiError("Rol bulunamadı.", 404);
    }

    const authUser = await userRepository.createAuthUser(email, password);

    try {
      await userRepository.updateProfile(authUser.id, {
        full_name,
        phone: phone || null,
        job_title: job_title || null,
        employee_no: employee_no || null,
        company_id: companyId,
        role_id: role.id,
        invited_by: currentUserId,
      });
    } catch (error) {
      await supabase.auth.admin.deleteUser(authUser.id);
      throw error;
    }
    try {
      await notificationService.createNotification({
        companyId,
        profileId: currentUserId,
        title: "Yeni çalışan oluşturuldu",
        message: `${full_name || email} başarıyla sisteme eklendi.`,
        type: "success",
        link: `/users/${authUser.id}`,
      });
    } catch (error) {
      console.error("USER CREATE NOTIFICATION ERROR:", error.message);
    }

    return authUser;
  }

  async getById(companyId, userId) {
    const user = await userRepository.getByIdAndCompany(userId, companyId);

    if (!user) {
      throw new Error("Kullanıcı bulunamadı.");
    }

    return user;
  }

  async updateUser(
    companyId,
    currentUserId,
    actorRoleCode,
    userId,
    updateData,
  ) {
    const existingUser = await userRepository.getByIdAndCompany(
      userId,
      companyId,
    );

    if (!existingUser) {
      throw new ApiError("Kullanıcı bulunamadı.", 404);
    }

    const authorizationResult = canUpdateUser({
      actorUserId: currentUserId,
      actorRoleCode,
      targetUserId: userId,
      targetRoleCode: existingUser.role?.code,
    });

    if (!authorizationResult.allowed) {
      throw new ApiError(authorizationResult.reason, 403);
    }

    const profileUpdateData = {
      ...updateData,
    };

    if (updateData.role_code) {
      if (!canAssignRole(actorRoleCode, updateData.role_code)) {
        throw new ApiError("Bu rolü atayamazsınız.", 403);
      }

      const role = await userRepository.getRoleByCode(updateData.role_code);

      if (!role) {
        throw new ApiError("Rol bulunamadı.", 404);
      }

      profileUpdateData.role_id = role.id;
      delete profileUpdateData.role_code;
    }

    const updatedUser = await userRepository.updateByIdAndCompany(
      userId,
      companyId,
      profileUpdateData,
    );

    if (!updatedUser) {
      throw new ApiError("Kullanıcı güncellenemedi.", 400);
    }

    return updatedUser;
  }

  async updateUserStatus(
    companyId,
    currentUserId,
    actorRoleCode,
    targetUserId,
    status,
  ) {
    const targetUser = await userRepository.getByIdAndCompany(
      targetUserId,
      companyId,
    );

    if (!targetUser) {
      throw new ApiError("Kullanıcı bulunamadı.", 404);
    }

    const authorizationResult = canChangeUserStatus({
      actorUserId: currentUserId,
      actorRoleCode,
      targetUserId,
      targetRoleCode: targetUser.role?.code,
      nextStatus: status,
    });

    if (!authorizationResult.allowed) {
      throw new ApiError(authorizationResult.reason, 403);
    }

    const updatedUser = await userRepository.updateByIdAndCompany(
      targetUserId,
      companyId,
      {
        status,
      },
    );

    if (!updatedUser) {
      throw new ApiError("Kullanıcı durumu güncellenemedi.", 400);
    }

    return updatedUser;
  }

  async deleteUser(companyId, currentUserId, actorRoleCode, targetUserId) {
    const targetUser = await userRepository.getByIdAndCompany(
      targetUserId,
      companyId,
    );

    if (!targetUser) {
      throw new ApiError("Kullanıcı bulunamadı.", 404);
    }

    const authorizationResult = canDeleteUser({
      actorUserId: currentUserId,
      actorRoleCode,
      targetUserId,
      targetRoleCode: targetUser.role?.code,
    });

    if (!authorizationResult.allowed) {
      throw new ApiError(authorizationResult.reason, 403);
    }

    const deletedUser = await userRepository.softDeleteByIdAndCompany(
      targetUserId,
      companyId,
    );

    if (!deletedUser) {
      throw new ApiError("Kullanıcı silinemedi.", 400);
    }

    return deletedUser;
  }

  async getDeletedUsers(companyId, filters) {
    return await userRepository.getDeletedByCompany(companyId, filters);
  }

  async restoreUser(companyId, userId) {
    await quotaService.assertUserLimit(companyId);

    const restoredUser = await userRepository.restoreByIdAndCompany(
      userId,
      companyId,
    );

    if (!restoredUser) {
      throw new ApiError("Silinmiş kullanıcı bulunamadı.", 404);
    }

    return restoredUser;
  }
}

export default new UserService();

