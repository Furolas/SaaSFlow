import supabaseAdmin, { supabaseAuth } from "../config/supabase.js";

class AuthRepository {
  async register(email, password) {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      throw error;
    }

    return data.user;
  }

  async login(email, password) {
    // Çalışan girişi anon-key client ile yapılır.
    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    const userId = data.user.id;

    // Profil sorguları service-role client ile yapılır.
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select(
        `
          id,
          company_id,
          status,
          deleted_at,
          role_id
        `,
      )
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile) {
      throw new Error("Profil bulunamadı.");
    }

    if (profile.deleted_at) {
      throw new Error("Hesabınız silinmiş.");
    }

    if (profile.status !== "active") {
      throw new Error("Hesabınız aktif değil veya engellenmiş.");
    }

    const { data: role, error: roleError } = await supabaseAdmin
      .from("roles")
      .select(
        `
          id,
          code,
          name
        `,
      )
      .eq("id", profile.role_id)
      .maybeSingle();

    if (roleError) {
      throw roleError;
    }

    if (!role) {
      throw new Error("Kullanıcı rolü bulunamadı.");
    }

    const lastLoginAt = new Date().toISOString();

    const { error: lastLoginError } = await supabaseAdmin
      .from("profiles")
      .update({
        last_login_at: lastLoginAt,
        updated_at: lastLoginAt,
      })
      .eq("id", userId);

    if (lastLoginError) {
      throw lastLoginError;
    }

    profile.role = role;
    profile.last_login_at = lastLoginAt;

    return {
      ...data,
      profile,
    };
  }

  async getUserContext(userId) {
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select(
        `
        id,
        company_id,
        status,
        deleted_at,
        role_id,
        full_name,
        email,
        phone,
        job_title,
        employee_no,
        avatar_url,
        timezone,
        language,
        last_login_at,
        created_at,
        updated_at,
        role:roles (
          id,
          code,
          name
        )
      `,
      )
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile) {
      throw new Error("Profil bulunamadı.");
    }

    if (profile.deleted_at) {
      throw new Error("Hesabınız silinmiş.");
    }

    if (profile.status !== "active") {
      throw new Error("Hesabınız aktif değil veya engellenmiş.");
    }

    if (!profile.role_id) {
      throw new Error("Kullanıcı rolü bulunamadı.");
    }

    const { data: rolePermissions, error: rolePermissionError } =
      await supabaseAdmin
        .from("role_permissions")
        .select("permission_id")
        .eq("role_id", profile.role_id);

    if (rolePermissionError) {
      throw rolePermissionError;
    }

    const permissionIds = (rolePermissions ?? [])
      .map((item) => item.permission_id)
      .filter(Boolean);

    let permissions = [];

    if (permissionIds.length > 0) {
      const { data, error } = await supabaseAdmin
        .from("permissions")
        .select("id, code, name")
        .in("id", permissionIds)
        .order("code", {
          ascending: true,
        });

      if (error) {
        throw error;
      }

      permissions = data ?? [];
    }

    return {
      profile,
      permissions,
    };
  }

  async updateProfile(userId, data) {
    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (data.full_name !== undefined) {
      updateData.full_name = data.full_name?.trim() || null;
    }

    if (data.phone !== undefined) {
      updateData.phone = data.phone?.trim() || null;
    }

    if (data.job_title !== undefined) {
      updateData.job_title = data.job_title?.trim() || null;
    }

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .update(updateData)
      .eq("id", userId)
      .is("deleted_at", null)
      .select(
        `
        id,
        company_id,
        full_name,
        email,
        phone,
        job_title,
        employee_no,
        avatar_url,
        timezone,
        language,
        last_login_at,
        status,
        created_at,
        updated_at,
        role:roles (
          id,
          code,
          name
        )
      `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!profile) {
      throw new Error("Profil bulunamadı.");
    }

    return profile;
  }

  async changePassword(user, currentPassword, newPassword) {
    const email = user?.email;
    const userId = user?.id;

    if (!email || !userId) {
      throw new Error("Kimliği doğrulanmış kullanıcı bilgisi eksik.");
    }

    /*
     * 1) Mevcut şifreyi doğrula
     */
    const { error: verifyError } = await supabaseAuth.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (verifyError) {
      throw new Error("Mevcut şifre yanlış.");
    }

    /*
     * 2) Yeni şifre eski şifreyle aynı olmasın
     */
    if (currentPassword === newPassword) {
      throw new Error("Yeni şifre mevcut şifreden farklı olmalıdır.");
    }

    /*
     * 3) Supabase Auth şifresini güncelle
     */
    const { data, error: updateError } =
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });

    if (updateError) {
      throw updateError;
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  }
}

export default new AuthRepository();
