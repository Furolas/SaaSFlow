import supabase from "../config/supabase.js";

class NotificationRepository {
  async getByProfile(profileId, companyId) {
    const { data, error } = await supabase
      .from("notifications")
      .select(
        `
        id,
        company_id,
        profile_id,
        title,
        message,
        type,
        is_read,
        read_at,
        expires_at,
        link,
        created_at
      `,
      )
      .eq("profile_id", profileId)
      .eq("company_id", companyId)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getUnreadCount(profileId, companyId) {
    const { count, error } = await supabase
      .from("notifications")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("profile_id", profileId)
      .eq("company_id", companyId)
      .eq("is_read", false)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

    if (error) {
      throw error;
    }

    return count ?? 0;
  }

  async getById(notificationId, profileId, companyId) {
    const { data, error } = await supabase
      .from("notifications")
      .select(
        `
        id,
        company_id,
        profile_id,
        title,
        message,
        type,
        is_read,
        read_at,
        expires_at,
        link,
        created_at
      `,
      )
      .eq("id", notificationId)
      .eq("profile_id", profileId)
      .eq("company_id", companyId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async markAsRead(notificationId, profileId, companyId) {
    const readAt = new Date().toISOString();

    const { data, error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: readAt,
      })
      .eq("id", notificationId)
      .eq("profile_id", profileId)
      .eq("company_id", companyId)
      .select(
        `
        id,
        company_id,
        profile_id,
        title,
        message,
        type,
        is_read,
        read_at,
        expires_at,
        link,
        created_at
      `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async create({
    companyId,
    profileId,
    title,
    message,
    type = "info",
    link = null,
    expiresAt = null,
  }) {
    const { data, error } = await supabase
      .from("notifications")
      .insert({
        company_id: companyId,
        profile_id: profileId,
        title,
        message,
        type,
        link,
        expires_at: expiresAt,
        is_read: false,
      })
      .select(
        `
      id,
      company_id,
      profile_id,
      title,
      message,
      type,
      is_read,
      read_at,
      expires_at,
      link,
      created_at
    `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async markAllAsRead(profileId, companyId) {
    const readAt = new Date().toISOString();

    const { data, error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: readAt,
      })
      .eq("profile_id", profileId)
      .eq("company_id", companyId)
      .eq("is_read", false)
      .select("id");

    if (error) {
      throw error;
    }

    return data ?? [];
  }
}

export default new NotificationRepository();
