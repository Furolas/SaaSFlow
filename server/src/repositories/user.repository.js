import supabase from "../config/supabase.js";

class UserRepository {
  "";
  async getAllByCompany(companyId, filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      roleCode = "",
      sortBy = "created_at",
      sortOrder = "desc",
      createdFrom = "",
      createdTo = "",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("profiles")
      .select(
        `
        id,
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
        role:roles!inner (
          id,
          code,
          name
        )
      `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (roleCode) {
      query = query.eq("roles.code", roleCode);
    }

    if (createdFrom) {
      query = query.gte("created_at", `${createdFrom}T00:00:00.000Z`);
    }

    if (createdTo) {
      query = query.lte("created_at", `${createdTo}T23:59:59.999Z`);
    }

    const { data, error, count } = await query
      .order(sortBy, {
        ascending: sortOrder === "asc",
      })

      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      users: data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async getByIdAndCompany(userId, companyId) {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        `
      id,
      full_name,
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
      .eq("id", userId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateByIdAndCompany(userId, companyId, updateData) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select(
        `
      id,
      full_name,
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

    return data;
  }

  async createAuthUser(email, password) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      throw error;
    }

    return data.user;
  }

  async getRoleByCode(roleCode) {
    const { data, error } = await supabase
      .from("roles")
      .select("id, code, name")
      .eq("code", roleCode)
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateProfile(userId, profileData) {
    const { data, error } = await supabase
      .from("profiles")
      .update(profileData)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async createProfile(profileData) {
    const { data, error } = await supabase
      .from("profiles")
      .insert(profileData)
      .select(
        `
      id,
      company_id,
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
      status,
      created_at,
      updated_at
    `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async deleteAuthUser(userId) {
    const { error } = await supabase.auth.admin.deleteUser(userId);

    if (error) {
      throw error;
    }

    return true;
  }

  async softDeleteByIdAndCompany(userId, companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("profiles")
      .update({
        status: "inactive",
        deleted_at: now,
        updated_at: now,
      })
      .eq("id", userId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select(
        `
      id,
      full_name,
      status,
      deleted_at,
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

    return data;
  }

  async getDeletedByCompany(companyId, filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      roleCode = "",
      sortBy = "deleted_at",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("profiles")
      .select(
        `
      id,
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
      deleted_at,
      role:roles!inner (
        id,
        code,
        name
      )
    `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId)
      .not("deleted_at", "is", null);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    if (roleCode) {
      query = query.eq("roles.code", roleCode);
    }

    const { data, error, count } = await query
      .order(sortBy, {
        ascending: sortOrder === "asc",
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      users: data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async restoreByIdAndCompany(userId, companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("profiles")
      .update({
        status: "active",
        deleted_at: null,
        updated_at: now,
      })
      .eq("id", userId)
      .eq("company_id", companyId)
      .not("deleted_at", "is", null)
      .select(
        `
      id,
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
      deleted_at,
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

    return data;
  }
}

export default new UserRepository();
