import supabase from "../config/supabase.js";

class TeamRepository {
  async getAllByCompany(companyId, filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      sortBy = "created_at",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("teams")
      .select(
        `
        id,
        company_id,
        name,
        description,
        created_at,
        updated_at
      `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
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
      teams: data,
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

  async getByIdAndCompany(teamId, companyId) {
    const { data, error } = await supabase
      .from("teams")
      .select(
        `
      id,
      company_id,
      name,
      description,
      created_at,
      updated_at
    `,
      )
      .eq("id", teamId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async create(teamData) {
    const { data, error } = await supabase
      .from("teams")
      .insert({
        ...teamData,
      })
      .select(
        `
      id,
      company_id,
      name,
      description,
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

  async updateByIdAndCompany(teamId, companyId, updateData) {
    const { data, error } = await supabase
      .from("teams")
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", teamId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select(
        `
      id,
      company_id,
      name,
      description,
      created_at,
      updated_at
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async softDeleteByIdAndCompany(teamId, companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("teams")
      .update({
        deleted_at: now,
        updated_at: now,
      })
      .eq("id", teamId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select(
        `
      id,
      company_id,
      name,
      description,
      created_at,
      updated_at,
      deleted_at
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
      sortBy = "deleted_at",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("teams")
      .select(
        `
      id,
      company_id,
      name,
      description,
      created_at,
      updated_at,
      deleted_at
    `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId)
      .not("deleted_at", "is", null);

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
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
      teams: data,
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

  async restoreByIdAndCompany(teamId, companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("teams")
      .update({
        deleted_at: null,
        updated_at: now,
      })
      .eq("id", teamId)
      .eq("company_id", companyId)
      .not("deleted_at", "is", null)
      .select(
        `
      id,
      company_id,
      name,
      description,
      created_at,
      updated_at,
      deleted_at
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getMembersByTeamAndCompany(teamId, companyId) {
    const { data, error } = await supabase
      .from("team_members")
      .select(
        `
      team_id,
      profile_id,
      created_at,
      profile:profiles!inner (
        id,
        company_id,
        full_name,
        email,
        phone,
        job_title,
        avatar_url,
        status,
        deleted_at,
        role:roles (
          id,
          code,
          name
        )
      )
    `,
      )
      .eq("team_id", teamId)
      .eq("profile.company_id", companyId)
      .eq("profile.status", "active")
      .is("profile.deleted_at", null)
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return data;
  }

  async getTeamsByProfileAndCompany(profileId, companyId) {
    const { data, error } = await supabase
      .from("team_members")
      .select(
        `
        team_id,
        created_at,
        team:teams!inner (
          id,
          company_id,
          name,
          description,
          created_at,
          updated_at,
          deleted_at
        )
      `,
      )
      .eq("profile_id", profileId)
      .eq("team.company_id", companyId)
      .is("team.deleted_at", null)
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getMembership(teamId, profileId) {
    const { data, error } = await supabase
      .from("team_members")
      .select("team_id, profile_id, created_at")
      .eq("team_id", teamId)
      .eq("profile_id", profileId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async addMember(teamId, profileId) {
    const { data, error } = await supabase
      .from("team_members")
      .insert({
        team_id: teamId,
        profile_id: profileId,
      })
      .select(
        `
      team_id,
      profile_id,
      created_at,
      profile:profiles (
        id,
        full_name,
        email,
        phone,
        job_title,
        avatar_url,
        status,
        role:roles (
          id,
          code,
          name
        )
      )
    `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async removeMember(teamId, profileId) {
    const { data, error } = await supabase
      .from("team_members")
      .delete()
      .eq("team_id", teamId)
      .eq("profile_id", profileId)
      .select("team_id, profile_id, created_at")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }
}

export default new TeamRepository();
