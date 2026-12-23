import notificationRepository from "../repositories/notification.repository.js";
import ApiError from "../utils/ApiError.js";

class NotificationService {
  async createNotification({
    companyId,
    profileId,
    title,
    message,
    type = "info",
    link = null,
    expiresAt = null,
  }) {
    if (!companyId || !profileId) {
      throw new ApiError("Şirket kimliği ve profil kimliği gereklidir.", 400);
    }

    if (!title || !String(title).trim()) {
      throw new ApiError("Bildirim başlığı gerekli.", 400);
    }

    const allowedTypes = ["info", "success", "warning", "error"];

    if (!allowedTypes.includes(type)) {
      throw new ApiError("Geçersiz bildirim türü.", 400);
    }

    return notificationRepository.create({
      companyId,
      profileId,
      title: String(title).trim(),
      message: message ? String(message).trim() : null,
      type,
      link,
      expiresAt,
    });
  }
  async getNotifications(profileId, companyId) {
    if (!profileId || !companyId) {
      throw new ApiError("Kullanıcı profili bilgisi gerekli.", 400);
    }

    return notificationRepository.getByProfile(profileId, companyId);
  }

  async getUnreadCount(profileId, companyId) {
    if (!profileId || !companyId) {
      throw new ApiError("Kullanıcı profili bilgisi gerekli.", 400);
    }

    const count = await notificationRepository.getUnreadCount(
      profileId,
      companyId,
    );

    return {
      count,
    };
  }

  async markAsRead(notificationId, profileId, companyId) {
    if (!notificationId) {
      throw new ApiError("Bildirim kimliği gerekli.", 400);
    }

    const notification = await notificationRepository.getById(
      notificationId,
      profileId,
      companyId,
    );

    if (!notification) {
      throw new ApiError("Bildirim bulunamadı.", 404);
    }

    // Zaten okunduysa gereksiz UPDATE yapma.
    if (notification.is_read) {
      return notification;
    }

    const updatedNotification = await notificationRepository.markAsRead(
      notificationId,
      profileId,
      companyId,
    );

    if (!updatedNotification) {
      throw new ApiError("Bildirim bulunamadı.", 404);
    }

    return updatedNotification;
  }

  async markAllAsRead(profileId, companyId) {
    if (!profileId || !companyId) {
      throw new ApiError("Kullanıcı profili bilgisi gerekli.", 400);
    }

    const updatedNotifications = await notificationRepository.markAllAsRead(
      profileId,
      companyId,
    );

    return {
      updated_count: updatedNotifications.length,
    };
  }
}

export default new NotificationService();
