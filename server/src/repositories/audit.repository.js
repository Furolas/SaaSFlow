import supabase from "../config/supabase.js";

class AuditRepository {
  async create(logData) {
    const { data, error } = await supabase
      .from("audit_logs")
      .insert({
        company_id: logData.companyId,
        profile_id: logData.profileId || null,
        action: logData.action,
        entity: logData.entity,
        entity_id: logData.entityId || null,
        ip_address: logData.ipAddress || null,
        user_agent: logData.userAgent || null,
        metadata: logData.metadata || null,
        old_values: logData.oldValues || null,
        new_values: logData.newValues || null,
      })
      .select(
        `
        id,
        company_id,
        profile_id,
        action,
        entity,
        entity_id,
        ip_address,
        user_agent,
        metadata,
        old_values,
        new_values,
        created_at
      `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async getAllByCompany(companyId, filters = {}) {
    const {
      page = 1,
      limit = 20,
      search = "",
      action = "",
      entity = "",
      profileId = "",
      createdFrom = "",
      createdTo = "",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("audit_logs")
      .select(
        `
        id,
        company_id,
        profile_id,
        action,
        entity,
        entity_id,
        ip_address,
        user_agent,
        metadata,
        old_values,
        new_values,
        created_at,
        profile:profiles (
          id,
          full_name,
          email,
          avatar_url,
          role:roles (
            id,
            code,
            name
          )
        )
      `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId);

    if (search) {
      query = query.or(`action.ilike.%${search}%,entity.ilike.%${search}%`);
    }

    if (action) {
      query = query.eq("action", action);
    }

    if (entity) {
      query = query.eq("entity", entity);
    }

    if (profileId) {
      query = query.eq("profile_id", profileId);
    }

    if (createdFrom) {
      query = query.gte("created_at", `${createdFrom}T00:00:00.000Z`);
    }

    if (createdTo) {
      query = query.lte("created_at", `${createdTo}T23:59:59.999Z`);
    }

    const { data, error, count } = await query
      .order("created_at", {
        ascending: sortOrder === "asc",
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      logs: data,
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

  async getByIdAndCompany(logId, companyId) {
    const { data, error } = await supabase
      .from("audit_logs")
      .select(
        `
        id,
        company_id,
        profile_id,
        action,
        entity,
        entity_id,
        ip_address,
        user_agent,
        metadata,
        old_values,
        new_values,
        created_at,
        profile:profiles (
          id,
          full_name,
          email,
          avatar_url,
          role:roles (
            id,
            code,
            name
          )
        )
      `,
      )
      .eq("id", logId)
      .eq("company_id", companyId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }
}

export default new AuditRepository();
