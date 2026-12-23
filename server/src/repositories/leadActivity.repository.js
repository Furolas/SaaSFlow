import supabase from "../config/supabase.js";

class LeadActivityRepository {
  async create(data) {
    const { data: activity, error } = await supabase
      .from("lead_activities")
      .insert({
        lead_id: data.lead_id,
        type: data.type,
        title: data.title,
        description: data.description,
        created_by: data.created_by,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return activity;
  }

  async getByLead(leadId) {
    const { data, error } = await supabase
      .from("lead_activities")
      .select(
        `
      id,
      lead_id,
      type,
      title,
      description,
      created_by,
      created_at,
      creator:profiles!lead_activities_created_by_fkey (
        id,
        full_name,
        email,
        avatar_url
      )
      `,
      )
      .eq("lead_id", leadId)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      throw error;
    }

    return data ?? [];
  }
}

export default new LeadActivityRepository();
