import api from "@/api/axios";

class NotificationService {
  async getAll() {
    const { data } = await api.get("/notifications");

    return data;
  }

  async getUnreadCount() {
    const { data } = await api.get("/notifications/unread-count");

    return data;
  }

  async markAsRead(notificationId) {
    const { data } = await api.patch(`/notifications/${notificationId}/read`);

    return data;
  }

  async markAllAsRead() {
    const { data } = await api.patch("/notifications/read-all");

    return data;
  }
}

export default new NotificationService();
