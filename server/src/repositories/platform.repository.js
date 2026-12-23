import supabase from "../config/supabase.js";

class PlatformRepository {
  async getProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        `
        *,
        company:companies(*)
      `,
      )
      .eq("id", userId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async getDashboardStats() {
    const [
      companiesResult,
      activeCompaniesResult,
      usersResult,
      customersResult,
      leadsResult,
      teamsResult,
    ] = await Promise.all([
      supabase
        .from("companies")
        .select("*", {
          count: "exact",
          head: true,
        })
        .is("deleted_at", null),

      supabase
        .from("companies")
        .select("*", {
          count: "exact",
          head: true,
        })
        .eq("status", "active")
        .is("deleted_at", null),

      supabase
        .from("profiles")
        .select("*", {
          count: "exact",
          head: true,
        })
        .is("deleted_at", null),

      supabase
        .from("customers")
        .select("*", {
          count: "exact",
          head: true,
        })
        .is("deleted_at", null),

      supabase
        .from("leads")
        .select("*", {
          count: "exact",
          head: true,
        })
        .is("deleted_at", null),

      supabase
        .from("teams")
        .select("*", {
          count: "exact",
          head: true,
        })
        .is("deleted_at", null),
    ]);

    const results = [
      companiesResult,
      activeCompaniesResult,
      usersResult,
      customersResult,
      leadsResult,
      teamsResult,
    ];

    const failedResult = results.find((result) => result.error);

    if (failedResult?.error) {
      throw failedResult.error;
    }

    return {
      total_companies: companiesResult.count ?? 0,
      active_companies: activeCompaniesResult.count ?? 0,
      total_users: usersResult.count ?? 0,
      total_customers: customersResult.count ?? 0,
      total_leads: leadsResult.count ?? 0,
      total_teams: teamsResult.count ?? 0,
    };
  }

  async getCompanies(filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      plan = "",
      sortBy = "created_at",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("companies")
      .select(
        `
        id,
        name,
        plan,
        status,
        email,
        phone,
        city,
        country,
        logo_url,
        created_at,
        updated_at,
        deleted_at
      `,
        {
          count: "exact",
        },
      )
      .is("deleted_at", null);

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`,
      );
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (plan) {
      query = query.eq("plan", plan);
    }

    const { data, error, count } = await query
      .order(sortBy, {
        ascending: sortOrder === "asc",
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const companies = await Promise.all(
      (data ?? []).map(async (company) => {
        const [usersResult, customersResult, leadsResult, teamsResult] =
          await Promise.all([
            supabase
              .from("profiles")
              .select("*", {
                count: "exact",
                head: true,
              })
              .eq("company_id", company.id)
              .is("deleted_at", null),

            supabase
              .from("customers")
              .select("*", {
                count: "exact",
                head: true,
              })
              .eq("company_id", company.id)
              .is("deleted_at", null),

            supabase
              .from("leads")
              .select("*", {
                count: "exact",
                head: true,
              })
              .eq("company_id", company.id)
              .is("deleted_at", null),

            supabase
              .from("teams")
              .select("*", {
                count: "exact",
                head: true,
              })
              .eq("company_id", company.id)
              .is("deleted_at", null),
          ]);

        const results = [
          usersResult,
          customersResult,
          leadsResult,
          teamsResult,
        ];

        const failedResult = results.find((result) => result.error);

        if (failedResult?.error) {
          throw failedResult.error;
        }

        return {
          ...company,
          usage: {
            users: usersResult.count ?? 0,
            customers: customersResult.count ?? 0,
            leads: leadsResult.count ?? 0,
            teams: teamsResult.count ?? 0,
          },
        };
      }),
    );

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      companies,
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

  async getCompanyById(companyId) {
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .is("deleted_at", null)
      .maybeSingle();

    if (companyError) {
      throw companyError;
    }

    if (!company) {
      return null;
    }

    // OWNER rolünü bul
    const { data: ownerRole, error: ownerRoleError } = await supabase
      .from("roles")
      .select("id, code, name")
      .eq("code", "OWNER")
      .maybeSingle();

    if (ownerRoleError) {
      throw ownerRoleError;
    }

    const [usersResult, customersResult, leadsResult, teamsResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("company_id", companyId)
          .is("deleted_at", null),

        supabase
          .from("customers")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("company_id", companyId)
          .is("deleted_at", null),

        supabase
          .from("leads")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("company_id", companyId)
          .is("deleted_at", null),

        supabase
          .from("teams")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("company_id", companyId)
          .is("deleted_at", null),
      ]);

    const countResults = [
      usersResult,
      customersResult,
      leadsResult,
      teamsResult,
    ];

    const failedResult = countResults.find((result) => result.error);

    if (failedResult?.error) {
      throw failedResult.error;
    }

    let owner = null;

    if (ownerRole?.id) {
      const { data: ownerProfile, error: ownerError } = await supabase
        .from("profiles")
        .select(
          `
        id,
        full_name,
        email,
        phone,
        status,
        avatar_url,
        created_at,
        role:roles (
          id,
          code,
          name
        )
      `,
        )
        .eq("company_id", companyId)
        .eq("role_id", ownerRole.id)
        .is("deleted_at", null)
        .order("created_at", {
          ascending: true,
        })
        .limit(1)
        .maybeSingle();

      if (ownerError) {
        throw ownerError;
      }

      owner = ownerProfile;
    }

    return {
      company,
      owner,
      usage: {
        users: usersResult.count ?? 0,
        customers: customersResult.count ?? 0,
        leads: leadsResult.count ?? 0,
        teams: teamsResult.count ?? 0,
      },
    };
  }

  async getDashboardActivity(days = 30) {
    const safeDays = Math.min(Math.max(Number(days) || 30, 7), 90);

    const startDate = new Date();

    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (safeDays - 1));

    const startIso = startDate.toISOString();

    const [
      companiesResult,
      usersResult,
      customersResult,
      leadsResult,
      teamsResult,
    ] = await Promise.all([
      supabase
        .from("companies")
        .select("id, created_at")
        .gte("created_at", startIso)
        .is("deleted_at", null),

      supabase
        .from("profiles")
        .select("id, created_at")
        .gte("created_at", startIso)
        .is("deleted_at", null),

      supabase
        .from("customers")
        .select("id, created_at")
        .gte("created_at", startIso)
        .is("deleted_at", null),

      supabase
        .from("leads")
        .select("id, created_at")
        .gte("created_at", startIso)
        .is("deleted_at", null),

      supabase
        .from("teams")
        .select("id, created_at")
        .gte("created_at", startIso)
        .is("deleted_at", null),
    ]);

    const results = [
      companiesResult,
      usersResult,
      customersResult,
      leadsResult,
      teamsResult,
    ];

    const failedResult = results.find((result) => result.error);

    if (failedResult?.error) {
      throw failedResult.error;
    }

    const dates = [];

    for (let index = 0; index < safeDays; index += 1) {
      const date = new Date(startDate);

      date.setDate(startDate.getDate() + index);

      dates.push(date);
    }

    const getDateKey = (value) => {
      const date = new Date(value);

      return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    };

    const countByDate = (records = []) => {
      const counts = {};

      for (const record of records) {
        const key = getDateKey(record.created_at);

        counts[key] = (counts[key] || 0) + 1;
      }

      return dates.map((date) => {
        return counts[getDateKey(date)] || 0;
      });
    };

    const labels = dates.map((date) =>
      date.toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "short",
      }),
    );

    return {
      range: safeDays,

      labels,

      series: {
        companies: countByDate(companiesResult.data),
        users: countByDate(usersResult.data),
        customers: countByDate(customersResult.data),
        leads: countByDate(leadsResult.data),
        teams: countByDate(teamsResult.data),
      },
    };
  }

  async getRecentDashboardData() {
    const [companiesResult, auditResult] = await Promise.all([
      supabase
        .from("companies")
        .select(
          `
        id,
        name,
        plan,
        status,
        created_at
      `,
        )
        .is("deleted_at", null)
        .order("created_at", {
          ascending: false,
        })
        .limit(5),

      supabase
        .from("audit_logs")
        .select(
          `
        id,
        action,
        entity,
        entity_id,
        metadata,
        created_at,
        company:companies (
          id,
          name
        ),
        profile:profiles (
          id,
          full_name,
          email
        )
      `,
        )
        .order("created_at", {
          ascending: false,
        })
        .limit(6),
    ]);

    if (companiesResult.error) {
      throw companiesResult.error;
    }

    if (auditResult.error) {
      throw auditResult.error;
    }

    return {
      recent_companies: companiesResult.data ?? [],
      recent_audit: auditResult.data ?? [],
    };
  }

  async getPlans() {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("price_monthly", { ascending: true });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async createPlan(payload) {
    const { data, error } = await supabase
      .from("plans")
      .insert({
        code: payload.code,
        name: payload.name,
        description: payload.description ?? null,
        price_monthly: payload.price_monthly ?? 0,
        currency: payload.currency ?? "TRY",
        max_users: payload.max_users ?? null,
        max_teams: payload.max_teams ?? null,
        max_customers: payload.max_customers ?? null,
        max_leads: payload.max_leads ?? null,
        status: payload.status ?? "active",
      })
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async updatePlan(planId, payload) {
    const updateData = {
      ...payload,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("plans")
      .update(updateData)
      .eq("id", planId)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async updatePlanStatus(planId, status) {
    const { data, error } = await supabase
      .from("plans")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", planId)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async deletePlan(planId) {
    const { data, error } = await supabase
      .from("plans")
      .delete()
      .eq("id", planId)
      .select("id")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getSubscriptions(filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      planId = "",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase.from("subscriptions").select(
      `
        id,
        company_id,
        plan_id,
        provider,
        external_id,
        status,
        cancel_at,
        current_period_start,
        current_period_end,
        created_at,
        updated_at,
        company:companies (
          id,
          name,
          email,
          status
        ),
        plan:plans!subscriptions_plan_id_fkey (
          id,
          code,
          name,
          price_monthly,
          currency,
          status
        )
      `,
      {
        count: "exact",
      },
    );

    if (status) {
      query = query.eq("status", status);
    }

    if (planId) {
      query = query.eq("plan_id", planId);
    }

    if (search) {
      query = query.ilike("company.name", `%${search}%`);
    }

    const { data, error, count } = await query
      .order("created_at", {
        ascending: false,
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      subscriptions: data ?? [],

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

  async getBillableSubscriptions() {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        `
      id,
      company_id,
      plan_id,
      status,
      cancel_at,
      current_period_start,
      current_period_end,
      company:companies (
        id,
        name,
        email,
        status
      ),
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        price_monthly,
        currency,
        status
      )
    `,
      )
      .in("status", ["active", "past_due"])
      .not("current_period_start", "is", null)
      .not("current_period_end", "is", null);

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getCurrentSubscriptionByCompany(companyId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        `
      id,
      company_id,
      plan_id,
      status,
      current_period_start,
      current_period_end,
      cancel_at,
      created_at
    `,
      )
      .eq("company_id", companyId)
      .in("status", ["trial", "active", "past_due"])
      .order("created_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getSubscriptionById(subscriptionId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        `
      id,
      company_id,
      plan_id,
      provider,
      external_id,
      status,
      current_period_start,
      current_period_end,
      cancel_at,
      created_at,
      updated_at
    `,
      )
      .eq("id", subscriptionId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async createSubscription(payload) {
    const { data, error } = await supabase
      .from("subscriptions")
      .insert({
        company_id: payload.company_id,
        plan_id: payload.plan_id,
        provider: payload.provider ?? "manual",
        external_id: payload.external_id ?? null,
        status: payload.status ?? "active",
        current_period_start: payload.current_period_start ?? null,
        current_period_end: payload.current_period_end ?? null,
        cancel_at: payload.cancel_at ?? null,
      })
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      ),
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        price_monthly,
        currency,
        status
      )
    `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateSubscription(subscriptionId, payload) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      ),
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        price_monthly,
        currency,
        status
      )
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async renewSubscription(subscriptionId, payload = {}) {
    const now = new Date();

    const periodStart = payload.current_period_start
      ? new Date(payload.current_period_start)
      : now;

    if (Number.isNaN(periodStart.getTime())) {
      throw new Error("Geçersiz abonelik dönemi başlangıcı.");
    }

    const periodEnd = payload.current_period_end
      ? new Date(payload.current_period_end)
      : new Date(periodStart);

    // current_period_end verilmediyse 1 ay ileri al.
    if (!payload.current_period_end) {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    if (Number.isNaN(periodEnd.getTime())) {
      throw new Error("Geçersiz abonelik dönemi bitişi.");
    }

    if (periodEnd <= periodStart) {
      throw new Error(
        "Abonelik dönemi bitişi, dönem başlangıcından sonra olmalıdır.",
      );
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        status: "active",
        cancel_at: null,
        current_period_start: periodStart.toISOString(),
        current_period_end: periodEnd.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      ),
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        price_monthly,
        currency,
        status
      )
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async syncSubscriptionLifecycle() {
    const now = new Date().toISOString();

    /*
     * İptal tarihi gelmiş abonelikleri kapat.
     * Hangi şirketlerin iptal edildiğini de alıyoruz.
     */
    const { data: cancelledSubscriptions, error: cancelError } = await supabase
      .from("subscriptions")
      .update({
        status: "cancelled",
        updated_at: now,
      })
      .neq("status", "cancelled")
      .not("cancel_at", "is", null)
      .lte("cancel_at", now)
      .select("id, company_id");

    if (cancelError) {
      throw cancelError;
    }

    /*
     * Aboneliği gerçekten sona eren şirketleri
     * FREE plana düşür.
     */
    const cancelledCompanyIds = [
      ...new Set(
        (cancelledSubscriptions ?? [])
          .map((item) => item.company_id)
          .filter(Boolean),
      ),
    ];

    if (cancelledCompanyIds.length > 0) {
      const { error: companyError } = await supabase
        .from("companies")
        .update({
          plan: "free",
          updated_at: now,
        })
        .in("id", cancelledCompanyIds)
        .is("deleted_at", null);

      if (companyError) {
        throw companyError;
      }
    }

    /*
     * Dönemi bitmiş ama iptal edilmemiş
     * active/trial abonelikleri past_due yap.
     *
     * Burada şirket planını FREE yapmıyoruz.
     */
    const { error: periodError } = await supabase
      .from("subscriptions")
      .update({
        status: "past_due",
        updated_at: now,
      })
      .in("status", ["trial", "active"])
      .not("current_period_end", "is", null)
      .lt("current_period_end", now)
      .or(`cancel_at.is.null,cancel_at.gt.${now}`);

    if (periodError) {
      throw periodError;
    }
  }

  async cancelSubscription(subscriptionId, cancelAt = null) {
    const now = new Date();
    const cancelDate = cancelAt ? new Date(cancelAt) : now;

    if (Number.isNaN(cancelDate.getTime())) {
      throw new Error("Geçersiz iptal tarihi.");
    }

    const shouldCancelNow = cancelDate <= now;

    const updateData = {
      cancel_at: cancelDate.toISOString(),
      updated_at: now.toISOString(),
    };

    // İptal tarihi geldiyse aboneliği hemen kapat.
    if (shouldCancelNow) {
      updateData.status = "cancelled";
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .update(updateData)
      .eq("id", subscriptionId)
      .select(
        `
      id,
      company_id,
      plan_id,
      provider,
      external_id,
      status,
      current_period_start,
      current_period_end,
      cancel_at,
      created_at,
      updated_at,
      company:companies (
        id,
        name,
        email,
        status
      ),
      plan:plans!subscriptions_plan_id_fkey (
        id,
        name,
        code
      )
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    // Abonelik hemen iptal edildiyse şirketi FREE plana düşür.
    if (shouldCancelNow) {
      const { error: companyError } = await supabase
        .from("companies")
        .update({
          plan: "free",
          updated_at: now.toISOString(),
        })
        .eq("id", data.company_id)
        .is("deleted_at", null);

      if (companyError) {
        throw companyError;
      }
    }

    return data;
  }

  async getQuotas() {
    const { data: companies, error: companiesError } = await supabase
      .from("companies")
      .select(
        `
      id,
      name,
      email,
      status
    `,
      )
      .is("deleted_at", null)
      .order("name", {
        ascending: true,
      });

    if (companiesError) {
      throw companiesError;
    }

    const result = await Promise.all(
      (companies ?? []).map(async (company) => {
        const [
          subscriptionResult,
          usersResult,
          teamsResult,
          customersResult,
          leadsResult,
        ] = await Promise.all([
          supabase
            .from("subscriptions")
            .select(
              `
            id,
            status,
            plan:plans!subscriptions_plan_id_fkey (
              id,
              code,
              name,
              max_users,
              max_teams,
              max_customers,
              max_leads
            )
          `,
            )
            .eq("company_id", company.id)
            .in("status", ["trial", "active", "past_due"])
            .order("created_at", {
              ascending: false,
            })
            .limit(1)
            .maybeSingle(),

          supabase
            .from("profiles")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("company_id", company.id)
            .is("deleted_at", null),

          supabase
            .from("teams")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("company_id", company.id)
            .is("deleted_at", null),

          supabase
            .from("customers")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("company_id", company.id)
            .is("deleted_at", null),

          supabase
            .from("leads")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("company_id", company.id)
            .is("deleted_at", null),
        ]);

        const failedResult = [
          subscriptionResult,
          usersResult,
          teamsResult,
          customersResult,
          leadsResult,
        ].find((item) => item.error);

        if (failedResult?.error) {
          throw failedResult.error;
        }

        const subscription = subscriptionResult.data ?? null;
        const plan = subscription?.plan ?? null;

        return {
          company,
          subscription: subscription
            ? {
                id: subscription.id,
                status: subscription.status,
              }
            : null,

          plan,

          usage: {
            users: usersResult.count ?? 0,
            teams: teamsResult.count ?? 0,
            customers: customersResult.count ?? 0,
            leads: leadsResult.count ?? 0,
          },

          limits: {
            users: plan?.max_users ?? null,
            teams: plan?.max_teams ?? null,
            customers: plan?.max_customers ?? null,
            leads: plan?.max_leads ?? null,
          },
        };
      }),
    );

    return result;
  }

  async getInvoices(filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      companyId = "",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase.from("invoices").select(
      `
      id,
      company_id,
      subscription_id,
      invoice_number,
      provider,
      external_id,
      status,
      currency,
      subtotal,
      tax_amount,
      total_amount,
      issued_at,
      due_at,
      paid_at,
      notes,
      created_at,
      updated_at,
      company:companies (
        id,
        name,
        email,
        status
      )
    `,
      {
        count: "exact",
      },
    );

    if (status) {
      query = query.eq("status", status);
    }

    if (companyId) {
      query = query.eq("company_id", companyId);
    }

    if (search) {
      query = query.ilike("invoice_number", `%${search}%`);
    }

    const { data, error, count } = await query
      .order("created_at", {
        ascending: false,
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / limit);

    return {
      invoices: data ?? [],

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

  async getNextInvoiceNumber(prefix) {
    const { data, error } = await supabase.rpc("next_invoice_number", {
      p_prefix: prefix,
    });

    if (error) {
      throw error;
    }

    return data;
  }

  async getInvoiceByBillingPeriod(
    subscriptionId,
    billingPeriodStart,
    billingPeriodEnd,
  ) {
    const { data, error } = await supabase
      .from("invoices")
      .select(
        `
      id,
      invoice_number,
      subscription_id,
      status,
      billing_period_start,
      billing_period_end
    `,
      )
      .eq("subscription_id", subscriptionId)
      .eq("billing_period_start", billingPeriodStart)
      .eq("billing_period_end", billingPeriodEnd)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async createInvoice(payload) {
    const { data, error } = await supabase
      .from("invoices")
      .insert({
        company_id: payload.company_id,
        subscription_id: payload.subscription_id ?? null,

        // Fatura kesildiği andaki plan snapshot bilgileri
        plan_id: payload.plan_id ?? null,
        plan_code: payload.plan_code ?? null,
        plan_name: payload.plan_name ?? null,
        unit_price: payload.unit_price ?? 0,

        invoice_number: payload.invoice_number,
        provider: payload.provider ?? "manual",
        external_id: payload.external_id ?? null,
        status: payload.status ?? "draft",
        currency: payload.currency ?? "TRY",
        subtotal: payload.subtotal ?? 0,
        tax_amount: payload.tax_amount ?? 0,
        total_amount: payload.total_amount ?? 0,
        issued_at: payload.issued_at ?? null,
        due_at: payload.due_at ?? null,
        paid_at: payload.paid_at ?? null,

        billing_period_start: payload.billing_period_start ?? null,
        billing_period_end: payload.billing_period_end ?? null,

        notes: payload.notes ?? null,
      })
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      )
    `,
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateInvoice(invoiceId, payload) {
    const { data, error } = await supabase
      .from("invoices")
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", invoiceId)
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      )
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateInvoiceStatus(invoiceId, status) {
    const updateData = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === "paid") {
      updateData.paid_at = new Date().toISOString();
    }

    if (status !== "paid") {
      updateData.paid_at = null;
    }

    const { data, error } = await supabase
      .from("invoices")
      .update(updateData)
      .eq("id", invoiceId)
      .select(
        `
      *,
      company:companies (
        id,
        name,
        email,
        status
      )
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async syncInvoiceLifecycle() {
    const now = new Date().toISOString();

    const { error } = await supabase
      .from("invoices")
      .update({
        status: "overdue",
        updated_at: now,
      })
      .eq("status", "open")
      .not("due_at", "is", null)
      .lt("due_at", now);

    if (error) {
      throw error;
    }
  }

  async getAuditLogs(filters = {}) {
    const {
      page = 1,
      limit = 20,
      search = "",
      action = "",
      entity = "",
      companyId = "",
      createdFrom = "",
      createdTo = "",
      sortOrder = "desc",
    } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase.from("audit_logs").select(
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
        company:companies (
          id,
          name
        ),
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
    );

    if (search) {
      query = query.or(`action.ilike.%${search}%,entity.ilike.%${search}%`);
    }

    if (action) {
      query = query.eq("action", action);
    }

    if (entity) {
      query = query.eq("entity", entity);
    }

    if (companyId) {
      query = query.eq("company_id", companyId);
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
      logs: data ?? [],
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

  async getSettings() {
    const { data, error } = await supabase
      .from("platform_settings")
      .select(
        `
        id,
        site_name,
        support_email,
        default_currency,
        default_timezone,
        maintenance_mode,
        allow_new_registrations,
        invoice_prefix,
        invoice_due_days,
        created_at,
        updated_at
      `,
      )
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateSettings(settingsId, payload) {
    const { data, error } = await supabase
      .from("platform_settings")
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", settingsId)
      .select(
        `
        id,
        site_name,
        support_email,
        default_currency,
        default_timezone,
        maintenance_mode,
        allow_new_registrations,
        invoice_prefix,
        invoice_due_days,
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

  async getPlanById(planId) {
    const { data, error } = await supabase
      .from("plans")
      .select(
        `
      id,
      code,
      name,
      status
    `,
      )
      .eq("id", planId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateCompanyPlan(companyId, planCode) {
    const companyPlan = String(planCode ?? "")
      .trim()
      .toLowerCase();

    const allowedPlans = ["free", "starter", "pro", "enterprise"];

    if (!allowedPlans.includes(companyPlan)) {
      throw new Error("Geçersiz şirket planı.");
    }

    const { data, error } = await supabase
      .from("companies")
      .update({
        plan: companyPlan,
        updated_at: new Date().toISOString(),
      })
      .eq("id", companyId)
      .is("deleted_at", null)
      .select(
        `
      id,
      name,
      plan,
      status
    `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getEnterpriseRequests(filters = {}) {
    const { page = 1, limit = 10, search = "", status = "" } = filters;

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase.from("enterprise_requests").select(
      `
      id,
      company_id,
      requested_by,
      contact_name,
      contact_email,
      contact_phone,
      employee_count,
      message,
      status,
      created_at,
      updated_at,
      company:companies (
        id,
        name,
        email,
        phone,
        plan,
        status
      ),
      requester:profiles!enterprise_requests_requested_by_fkey (
        id,
        full_name,
        email
      )
    `,
      {
        count: "exact",
      },
    );

    if (status) {
      query = query.eq("status", status);
    }

    if (search) {
      const normalizedSearch = search.trim();

      const { data: matchedCompanies, error: companySearchError } =
        await supabase
          .from("companies")
          .select("id")
          .ilike("name", `%${normalizedSearch}%`)
          .is("deleted_at", null);

      if (companySearchError) {
        throw companySearchError;
      }

      const matchedCompanyIds = (matchedCompanies ?? []).map(
        (company) => company.id,
      );

      const directSearch = [
        `contact_name.ilike.%${normalizedSearch}%`,
        `contact_email.ilike.%${normalizedSearch}%`,
        `contact_phone.ilike.%${normalizedSearch}%`,
      ];

      if (matchedCompanyIds.length > 0) {
        directSearch.push(`company_id.in.(${matchedCompanyIds.join(",")})`);
      }

      query = query.or(directSearch.join(","));
    }

    const { data, error, count } = await query
      .order("created_at", {
        ascending: false,
      })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      requests: data ?? [],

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

  async updateEnterpriseRequestStatus(requestId, status) {
    const { data, error } = await supabase
      .from("enterprise_requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .select(
        `
      id,
      company_id,
      requested_by,
      contact_name,
      contact_email,
      contact_phone,
      employee_count,
      message,
      status,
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

  async createEnterpriseContract(payload) {
    const {
      company_id,
      enterprise_request_id,
      subscription_id = null,
      price_monthly,
      currency = "TRY",
      max_users = null,
      max_teams = null,
      max_customers = null,
      max_leads = null,
      starts_at = null,
      ends_at = null,
      notes = null,
    } = payload;

    const { data, error } = await supabase
      .from("enterprise_contracts")
      .insert({
        company_id,
        enterprise_request_id,
        subscription_id,
        price_monthly,
        currency,
        max_users,
        max_teams,
        max_customers,
        max_leads,
        status: "draft",
        starts_at,
        ends_at,
        notes,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async getEnterpriseContractById(contractId) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .select("*")
      .eq("id", contractId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async getActiveSubscriptionByCompany(companyId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        `
      id,
      company_id,
      plan_id,
      pending_plan_id,
      provider,
      external_id,
      status,
      current_period_start,
      current_period_end,
      cancel_at,
      created_at,
      updated_at
    `,
      )
      .eq("company_id", companyId)
      .in("status", ["trial", "active", "past_due"])
      .order("created_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getEnterprisePlan() {
    const { data, error } = await supabase
      .from("plans")
      .select(
        `
      id,
      code,
      name,
      status
    `,
      )
      .eq("code", "ENTERPRISE")
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async activateEnterpriseSubscription(subscriptionId, enterprisePlanId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        plan_id: enterprisePlanId,
        pending_plan_id: null,
        status: "active",
        cancel_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscriptionId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async restoreSubscriptionPlan(subscriptionId, planId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        plan_id: planId,
        pending_plan_id: null,
        status: "active",
        cancel_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscriptionId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async activateEnterpriseContract(contractId, subscriptionId) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .update({
        status: "active",
        subscription_id: subscriptionId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", contractId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async getEnterpriseContractByRequestId(requestId) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .select("*")
      .eq("enterprise_request_id", requestId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }
  async getActiveEnterpriseContractByCompanyId(companyId) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .select("*")
      .eq("company_id", companyId)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async cancelEnterpriseContract(contractId) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", contractId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async updateEnterpriseContractPreviousPlan(
    contractId,
    previousPlanId,
    previousPlanCode,
  ) {
    const { data, error } = await supabase
      .from("enterprise_contracts")
      .update({
        previous_plan_id: previousPlanId,
        previous_plan_code: previousPlanCode,
        updated_at: new Date().toISOString(),
      })
      .eq("id", contractId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async expireEnterpriseContracts() {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("enterprise_contracts")
      .update({
        status: "expired",
        updated_at: now,
      })
      .eq("status", "active")
      .lte("ends_at", now)
      .select("*");

    if (error) {
      throw error;
    }

    return data || [];
  }
}

export default new PlatformRepository();
