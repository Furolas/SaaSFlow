import supabase from "../config/supabase.js";

class CompanyRepository {
  /**
   * Çalışanın bağlı olduğu aktif şirketi getirir.
   */
  async getCurrentCompany(userId) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("company_id")
      .eq("id", userId)
      .is("deleted_at", null)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile?.company_id) {
      return null;
    }

    return this.getCompanyById(profile.company_id);
  }

  /**
   * Aktif şirketi ID ile getirir.
   */
  async getCompanyById(companyId) {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Yeni şirket oluşturur.
   */
  async createCompany(companyData) {
    const payload = {
      name: companyData.name,
      logo_url: companyData.logo_url || companyData.logoUrl || null,
      plan: companyData.plan || "free",
      status: companyData.status || "active",
      tax_number: companyData.tax_number || companyData.taxNumber || null,
      website: companyData.website || null,
      phone: companyData.phone || null,
      email: companyData.email || null,
      industry: companyData.industry || null,
      address: companyData.address || null,
      city: companyData.city || null,
      country: companyData.country || null,
      description: companyData.description || null,
    };

    const { data, error } = await supabase
      .from("companies")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Şirket bilgilerini günceller.
   */
  async updateCompany(companyId, companyData) {
    const payload = {
      name: companyData.name,
      logo_url:
        companyData.logo_url !== undefined
          ? companyData.logo_url
          : companyData.logoUrl,
      tax_number:
        companyData.tax_number !== undefined
          ? companyData.tax_number
          : companyData.taxNumber,
      website: companyData.website,
      phone: companyData.phone,
      email: companyData.email,
      industry: companyData.industry,
      address: companyData.address,
      city: companyData.city,
      country: companyData.country,
      description: companyData.description,
      updated_at: new Date().toISOString(),
    };

    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined),
    );

    const { data, error } = await supabase
      .from("companies")
      .update(cleanPayload)
      .eq("id", companyId)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Şirketi soft delete ile siler.
   */
  async deleteCompany(companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("companies")
      .update({
        status: "inactive",
        deleted_at: now,
        updated_at: now,
      })
      .eq("id", companyId)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Giriş yapan Çalışanın şirketini liste formatında getirir.
   */
  async getCompanies(companyId) {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    return data ?? [];
  }
}

export default new CompanyRepository();
