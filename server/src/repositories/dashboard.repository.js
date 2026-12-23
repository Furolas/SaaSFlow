import supabase from "../config/supabase.js";

class DashboardRepository {
  async getStats(companyId) {
    // ===========================
    // Toplam Müşteri
    // ===========================
    const { count: totalCustomers, error: customerError } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (customerError) throw customerError;

    // ===========================
    // Toplam Lead
    // ===========================
    const { count: totalLeads, error: leadError } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (leadError) throw leadError;

    // ===========================
    // Aktif Lead
    // ===========================
    const { count: activeLeads, error: activeError } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .neq("status", "won")
      .neq("status", "lost")
      .is("deleted_at", null);

    if (activeError) throw activeError;

    // ===========================
    // Kazanılan Lead
    // ===========================
    const { count: wonLeads, error: wonError } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .eq("status", "won")
      .is("deleted_at", null);

    if (wonError) throw wonError;

    // ===========================
    // Kazanılan Satış Değeri
    // ===========================
    const { data: wonLeadValues, error: wonValueError } = await supabase
      .from("leads")
      .select("estimated_value")
      .eq("company_id", companyId)
      .eq("status", "won")
      .is("deleted_at", null);

    if (wonValueError) throw wonValueError;

    const wonSalesValue = (wonLeadValues ?? []).reduce(
      (sum, lead) => sum + Number(lead.estimated_value || 0),
      0,
    );

    // ===========================
    // Bu Ay Başlangıcı
    // ===========================
    const now = new Date();

    const startOfMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    ).toISOString();

    // ===========================
    // Bu Ay Açılan Lead
    // ===========================
    const { count: leadsThisMonth, error: leadsThisMonthError } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .gte("created_at", startOfMonth);

    if (leadsThisMonthError) throw leadsThisMonthError;

    // ===========================
    // Bu Ay Kazanılan Lead
    // ===========================
    const { count: wonLeadsThisMonth, error: wonLeadsThisMonthError } =
      await supabase
        .from("leads")
        .select("*", { count: "exact", head: true })
        .eq("company_id", companyId)
        .eq("status", "won")
        .is("deleted_at", null)
        .gte("updated_at", startOfMonth);

    if (wonLeadsThisMonthError) throw wonLeadsThisMonthError;

    // ===========================
    // Kaybedilen Lead
    // ===========================
    const { count: lostLeads, error: lostError } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("company_id", companyId)
      .eq("status", "lost")
      .is("deleted_at", null);

    if (lostError) throw lostError;

    const closedLeads = Number(wonLeads || 0) + Number(lostLeads || 0);

    const conversionRate =
      closedLeads === 0 ? 0 : (Number(wonLeads || 0) / closedLeads) * 100;

    // ===========================
    // Pipeline
    // ===========================
    const { data: pipeline, error: pipelineError } = await supabase
      .from("leads")
      .select("estimated_value")
      .eq("company_id", companyId)
      .neq("status", "won")
      .neq("status", "lost")
      .is("deleted_at", null);

    if (pipelineError) throw pipelineError;

    const estimatedPipelineValue = (pipeline ?? []).reduce(
      (sum, item) => sum + Number(item.estimated_value || 0),
      0,
    );

    // ===========================
    // Son Müşteriler
    // ===========================
    const { data: recentCustomers, error: recentCustomersError } =
      await supabase
        .from("customers")
        .select("id, full_name, email, created_at")
        .eq("company_id", companyId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5);

    if (recentCustomersError) throw recentCustomersError;

    // ===========================
    // Son Leadler
    // ===========================
    const { data: recentLeads, error: recentLeadsError } = await supabase
      .from("leads")
      .select(
        `
        id,
        status,
        estimated_value,
        created_at,
        customer:customers(
          full_name
        )
      `,
      )
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(5);

    if (recentLeadsError) throw recentLeadsError;

    return {
      stats: {
        totalCustomers,
        totalLeads,
        activeLeads,
        wonLeads,
        lostLeads,
        estimatedPipelineValue,
        wonSalesValue,
        leadsThisMonth,
        wonLeadsThisMonth,
        conversionRate,
      },

      recentCustomers: recentCustomers ?? [],

      recentLeads: recentLeads ?? [],
    };
  }

  // ==========================================
  // Dashboard Chart - Lead Status
  // ==========================================
  async getLeadStatusChart(companyId) {
    const { data: leads, error } = await supabase
      .from("leads")
      .select("status")
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) throw error;

    const chart = {
      new: 0,
      contacted: 0,
      proposal: 0,
      won: 0,
      lost: 0,
    };

    (leads ?? []).forEach((lead) => {
      if (chart[lead.status] !== undefined) {
        chart[lead.status]++;
      }
    });

    return chart;
  }

  async getPipelineChart(companyId) {
    const { data, error } = await supabase
      .from("leads")
      .select("status, estimated_value")
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    const pipeline = {
      new: 0,
      contacted: 0,
      proposal: 0,
      won: 0,
      lost: 0,
    };

    data.forEach((lead) => {
      pipeline[lead.status] += Number(lead.estimated_value || 0);
    });

    return pipeline;
  }

  async getMonthlySalesChart(companyId) {
    const now = new Date();

    const startDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1, 0, 0, 0, 0),
    );

    const { data, error } = await supabase
      .from("leads")
      .select("estimated_value, closed_at")
      .eq("company_id", companyId)
      .eq("status", "won")
      .is("deleted_at", null)
      .not("closed_at", "is", null)
      .gte("closed_at", startDate.toISOString())
      .order("closed_at", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1),
      );

      const key = `${date.getUTCFullYear()}-${String(
        date.getUTCMonth() + 1,
      ).padStart(2, "0")}`;

      months.push({
        month: key,
        value: 0,
      });
    }

    (data ?? []).forEach((lead) => {
      if (!lead.closed_at) return;

      const closedDate = new Date(lead.closed_at);

      const key = `${closedDate.getUTCFullYear()}-${String(
        closedDate.getUTCMonth() + 1,
      ).padStart(2, "0")}`;

      const month = months.find((item) => item.month === key);

      if (month) {
        month.value += Number(lead.estimated_value || 0);
      }
    });

    return months;
  }
}

export default new DashboardRepository();
