import supabase from "../config/supabase.js";

class LeadRepository {
  async getAllByCompany(
    companyId,
    page = 1,
    limit = 10,
    search = "",
    sort = "created_at",
    order = "desc",
    status = "",
    source = "",
    assignedTo = "",
  ) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const allowedSortFields = [
      "created_at",
      "estimated_value",
      "expected_close_date",
      "status",
    ];

    const sortField = allowedSortFields.includes(sort) ? sort : "created_at";

    let customerIds = [];

    if (search) {
      const { data: customers, error: customerError } = await supabase
        .from("customers")
        .select("id")
        .eq("company_id", companyId)
        .ilike("full_name", `%${search}%`);

      if (customerError) throw customerError;

      customerIds = customers.map((c) => c.id);
    }

    let query = supabase
      .from("leads")
      .select(
        `
    *,
    customer:customers(
      id,
      full_name,
      email,
      phone,
      company_name
    )
    `,
        { count: "exact" },
      )
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (search) {
      if (customerIds.length > 0) {
        query = query.or(
          `notes.ilike.%${search}%,source.ilike.%${search}%,customer_id.in.(${customerIds.join(",")})`,
        );
      } else {
        query = query.or(`notes.ilike.%${search}%,source.ilike.%${search}%`);
      }
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (source) {
      query = query.eq("source", source);
    }

    if (assignedTo) {
      query = query.eq("assigned_to", assignedTo);
    }

    const { data, error, count } = await query
      .order(sortField, {
        ascending: order === "asc",
      })
      .range(from, to);

    if (error) throw error;

    return {
      data,
      count,
    };
  }

  async getPipelineByCompany(
    companyId,
    search = "",
    status = "",
    source = "",
    assignedTo = "",
  ) {
    let customerIds = [];

    if (search) {
      const { data: customers, error: customerError } = await supabase
        .from("customers")
        .select("id")
        .eq("company_id", companyId)
        .ilike("full_name", `%${search}%`);

      if (customerError) {
        throw customerError;
      }

      customerIds = customers.map((customer) => customer.id);
    }

    let query = supabase
      .from("leads")
      .select(
        `
      *,
      customer:customers(
        id,
        full_name,
        email,
        phone,
        company_name
      ),
      assignee:profiles!leads_assigned_to_fkey(
        id,
        full_name,
        email
      )
      `,
      )
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (search) {
      if (customerIds.length > 0) {
        query = query.or(
          `notes.ilike.%${search}%,source.ilike.%${search}%,customer_id.in.(${customerIds.join(",")})`,
        );
      } else {
        query = query.or(`notes.ilike.%${search}%,source.ilike.%${search}%`);
      }
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (source) {
      query = query.eq("source", source);
    }
    if (assignedTo) {
      query = query.eq("assigned_to", assignedTo);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async create(companyId, payload) {
    const { data, error } = await supabase
      .from("leads")
      .insert({
        company_id: companyId,
        ...payload,
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async getById(companyId, leadId) {
    const { data, error } = await supabase
      .from("leads")
      .select(
        `
      *,
      customer:customers(
        id,
        full_name,
        email,
        phone,
        company_name
      ),
      assignee:profiles!leads_assigned_to_fkey(
        id,
        full_name,
        email
      )
    `,
      )
      .eq("id", leadId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .single();

    if (error) throw error;

    return data;
  }

  async update(id, companyId, payload) {
    const { data, error } = await supabase
      .from("leads")
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async delete(id, companyId) {
    const { data, error } = await supabase
      .from("leads")
      .update({
        deleted_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async findOpenLeadByCustomer(companyId, customerId) {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("company_id", companyId)
      .eq("customer_id", customerId)
      .in("status", ["new", "contacted", "qualified", "proposal"])
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }
  async getSources(companyId) {
    const { data, error } = await supabase
      .from("leads")
      .select("source")
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) throw error;

    return [...new Set(data.map((x) => x.source).filter(Boolean))].sort();
  }
}

export default new LeadRepository();
