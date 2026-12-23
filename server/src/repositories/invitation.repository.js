import supabase from "../config/supabase.js";

class InvitationRepository {
  async createInvitation(payload) {
    const { data, error } = await supabase
      .from("user_invitations")
      .insert(payload)
      .select(
        `
        id,
        company_id,
        role_id,
        email,
        status,
        invited_by,
        expires_at,
        accepted_at,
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

  async findByTokenHash(tokenHash) {
    const { data, error } = await supabase
      .from("user_invitations")
      .select(
        `
        id,
        company_id,
        role_id,
        email,
        token_hash,
        status,
        invited_by,
        expires_at,
        accepted_at,
        created_at,
        updated_at,
        company:companies(
          id,
          name
        ),
        role:roles(
          id,
          code,
          name
        )
      `,
      )
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getPendingByCompanyAndEmail(companyId, email) {
    const { data, error } = await supabase
      .from("user_invitations")
      .select(
        `
        id,
        company_id,
        role_id,
        email,
        status,
        expires_at,
        created_at
      `,
      )
      .eq("company_id", companyId)
      .eq("email", email.toLowerCase())
      .eq("status", "pending")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async markAccepted(invitationId) {
    const { data, error } = await supabase
      .from("user_invitations")
      .update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", invitationId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }
}

export default new InvitationRepository();
