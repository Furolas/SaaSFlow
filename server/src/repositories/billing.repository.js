import supabase from "../config/supabase.js";

class BillingRepository {
  async getCurrentSubscription(companyId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        ` 
      id, 
      company_id, 
      plan_id, 
      pending_plan_id, 
      provider, 
      status, 
      cancel_at, 
      current_period_start, 
      current_period_end, 
      created_at, 
      updated_at, 

      plan:plans!subscriptions_plan_id_fkey ( 
        id, 
        code, 
        name, 
        description, 
        price_monthly, 
        currency, 
        max_users, 
        max_teams, 
        max_customers, 
        max_leads, 
        status 
      ),

      pending_plan:plans!subscriptions_pending_plan_id_fkey (
        id,
        code,
        name,
        description,
        price_monthly,
        currency,
        max_users,
        max_teams,
        max_customers,
        max_leads,
        status
      )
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

  async getInvoices(companyId) {
    const { data, error } = await supabase
      .from("invoices")
      .select(
        `
        id,
        subscription_id,
        invoice_number,
        status,
        currency,
        subtotal,
        tax_amount,
        total_amount,
        issued_at,
        due_at,
        paid_at,
        billing_period_start,
        billing_period_end,
        created_at
      `,
      )
      .eq("company_id", companyId)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getUsage(companyId) {
    const [usersResult, teamsResult, customersResult, leadsResult] =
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
          .from("teams")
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
      ]);

    const results = [usersResult, teamsResult, customersResult, leadsResult];

    const failedResult = results.find((result) => result.error);

    if (failedResult) {
      throw failedResult.error;
    }

    return {
      users: usersResult.count ?? 0,
      teams: teamsResult.count ?? 0,
      customers: customersResult.count ?? 0,
      leads: leadsResult.count ?? 0,
    };
  }

  async getAvailablePlans() {
    const { data, error } = await supabase
      .from("plans")
      .select(
        `
      id,
      code,
      name,
      description,
      price_monthly,
      currency,
      max_users,
      max_teams,
      max_customers,
      max_leads,
      status
    `,
      )
      .eq("status", "active")
      .order("price_monthly", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async getPlanById(planId) {
    const { data, error } = await supabase
      .from("plans")
      .select(
        `
        id,
        code,
        name,
        description,
        price_monthly,
        currency,
        max_users,
        max_teams,
        max_customers,
        max_leads,
        status
      `,
      )
      .eq("id", planId)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async createFreeSubscription(companyId, planId) {
    const now = new Date();

    const periodEnd = new Date(now);
    periodEnd.setFullYear(periodEnd.getFullYear() + 10);

    const { data, error } = await supabase
      .from("subscriptions")
      .insert({
        company_id: companyId,
        plan_id: planId,
        provider: "manual",
        status: "active",
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        cancel_at: null,
      })
      .select(
        `
      id,
      company_id,
      plan_id,
      provider,
      status,
      cancel_at,
      current_period_start,
      current_period_end,
      created_at,
      updated_at,
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        description,
        price_monthly,
        currency,
        max_users,
        max_teams,
        max_customers,
        max_leads,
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

  async updateSubscriptionPlan(subscriptionId, planId) {
    const now = new Date();

    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        plan_id: planId,
        status: "active",
        cancel_at: null,
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      id,
      company_id,
      plan_id,
      provider,
      status,
      cancel_at,
      current_period_start,
      current_period_end,
      created_at,
      updated_at,
      plan:plans!subscriptions_plan_id_fkey (
        id,
        code,
        name,
        description,
        price_monthly,
        currency,
        max_users,
        max_teams,
        max_customers,
        max_leads,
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

  async scheduleSubscriptionPlanChange(subscriptionId, planId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        pending_plan_id: planId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      id,
      company_id,
      plan_id,
      pending_plan_id,
      provider,
      status,
      cancel_at,
      current_period_start,
      current_period_end,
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

  async cancelScheduledPlanChange(subscriptionId) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        pending_plan_id: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      id,
      company_id,
      plan_id,
      pending_plan_id,
      status,
      current_period_start,
      current_period_end,
      updated_at
      `,
      )
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async applyScheduledPlanChange(subscriptionId, planId) {
    const now = new Date();

    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        plan_id: planId,
        pending_plan_id: null,
        status: "active",
        cancel_at: null,
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", subscriptionId)
      .select(
        `
      id,
      company_id,
      plan_id,
      pending_plan_id,
      provider,
      status,
      cancel_at,
      current_period_start,
      current_period_end,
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

  async getDueScheduledPlanChanges() {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        `
      id,
      company_id,
      plan_id,
      pending_plan_id,
      status,
      current_period_start,
      current_period_end
      `,
      )
      .not("pending_plan_id", "is", null)
      .lte("current_period_end", now)
      .in("status", ["trial", "active", "past_due"]);

    if (error) {
      throw error;
    }

    return data ?? [];
  }

  async updateCompanyPlan(companyId, planCode) {
    const companyPlan = String(planCode ?? "")
      .trim()
      .toLowerCase();

    const allowedPlans = ["free", "starter", "pro", "growth", "enterprise"];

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

  async getPendingEnterpriseRequest(companyId) {
    const { data, error } = await supabase
      .from("enterprise_requests")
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
      .eq("company_id", companyId)
      .eq("status", "pending")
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

  async createEnterpriseRequest({
    companyId,
    requestedBy,
    contactName = null,
    contactEmail = null,
    contactPhone = null,
    employeeCount = null,
    message = null,
  }) {
    const { data, error } = await supabase
      .from("enterprise_requests")
      .insert({
        company_id: companyId,
        requested_by: requestedBy,
        contact_name: contactName,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        employee_count: employeeCount,
        message,
        status: "pending",
      })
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
      .single();

    if (error) {
      throw error;
    }

    return data;
  }
}

export default new BillingRepository();
