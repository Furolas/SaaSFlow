import notificationService from "../services/notification.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

class NotificationController {
  getNotifications = asyncHandler(async (req, res) => {
    const profileId = req.profile.id;
    const companyId = req.profile.company_id;

    const notifications = await notificationService.getNotifications(
      profileId,
      companyId,
    );

    return res
      .status(200)
      .json(
        ApiResponse.success("Bildirimler başarıyla alındı.", notifications),
      );
  });

  getUnreadCount = asyncHandler(async (req, res) => {
    const profileId = req.profile.id;
    const companyId = req.profile.company_id;

    const result = await notificationService.getUnreadCount(
      profileId,
      companyId,
    );

    return res
      .status(200)
      .json(
        ApiResponse.success(
          "Okunmamış bildirim sayısı başarıyla alındı.",
          result,
        ),
      );
  });

  markAsRead = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const profileId = req.profile.id;
    const companyId = req.profile.company_id;

    const notification = await notificationService.markAsRead(
      notificationId,
      profileId,
      companyId,
    );

    return res
      .status(200)
      .json(
        ApiResponse.success(
          "Bildirim okundu olarak işaretlendi.",
          notification,
        ),
      );
  });

  markAllAsRead = asyncHandler(async (req, res) => {
    const profileId = req.profile.id;
    const companyId = req.profile.company_id;

    const result = await notificationService.markAllAsRead(
      profileId,
      companyId,
    );

    return res
      .status(200)
      .json(
        ApiResponse.success(
          "Tüm bildirimler okundu olarak işaretlendi.",
          result,
        ),
      );
  });
}

export default new NotificationController();
