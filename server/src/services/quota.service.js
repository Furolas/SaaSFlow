import supabase from "../config/supabase.js";
import ApiError from "../utils/ApiError.js";

class QuotaService {
  async getCompanyQuota(companyId) {
    const { data: subscription, error } = await supabase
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

    if (!subscription?.plan) {
      throw new ApiError("Şirketin aktif bir abonelik planı yok.", 403);
    }

    // Normal planlarda mevcut plan limitlerini kullan.
    if (subscription.plan.code !== "ENTERPRISE") {
      return subscription.plan;
    }

    // Enterprise planında şirkete özel aktif sözleşmeyi bul.
    const { data: contract, error: contractError } = await supabase
      .from("enterprise_contracts")
      .select(
        `
        id,
        company_id,
        subscription_id,
        max_users,
        max_teams,
        max_customers,
        max_leads,
        status,
        starts_at,
        ends_at
      `,
      )
      .eq("company_id", companyId)
      .eq("subscription_id", subscription.id)
      .eq("status", "active")
      .order("created_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (contractError) {
      throw contractError;
    }

    if (!contract) {
      throw new ApiError("Aktif Enterprise sözleşmesi bulunamadı.", 403);
    }

    return {
      ...subscription.plan,

      max_users: contract.max_users,
      max_teams: contract.max_teams,
      max_customers: contract.max_customers,
      max_leads: contract.max_leads,

      enterprise_contract_id: contract.id,
    };
  }

  async assertUserLimit(companyId) {
    const plan = await this.getCompanyQuota(companyId);

    if (plan.max_users === null) {
      return;
    }

    const { count, error } = await supabase
      .from("profiles")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    if ((count ?? 0) >= plan.max_users) {
      throw new ApiError(
        `User quota exceeded. Your plan allows up to ${plan.max_users} users.`,
        403,
      );
    }
  }

  async assertTeamLimit(companyId) {
    const plan = await this.getCompanyQuota(companyId);

    if (plan.max_teams === null) {
      return;
    }

    const { count, error } = await supabase
      .from("teams")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    if ((count ?? 0) >= plan.max_teams) {
      throw new ApiError(
        `Team quota exceeded. Your plan allows up to ${plan.max_teams} teams.`,
        403,
      );
    }
  }

  async assertCustomerLimit(companyId) {
    const plan = await this.getCompanyQuota(companyId);

    if (plan.max_customers === null) {
      return;
    }

    const { count, error } = await supabase
      .from("customers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    if ((count ?? 0) >= plan.max_customers) {
      throw new ApiError(
        `Customer quota exceeded. Your plan allows up to ${plan.max_customers} customers.`,
        403,
      );
    }
  }

  async assertLeadLimit(companyId) {
    const plan = await this.getCompanyQuota(companyId);

    if (plan.max_leads === null) {
      return;
    }

    const { count, error } = await supabase
      .from("leads")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    if ((count ?? 0) >= plan.max_leads) {
      throw new ApiError(
        `Lead quota exceeded. Your plan allows up to ${plan.max_leads} leads.`,
        403,
      );
    }
  }
}

export default new QuotaService();
