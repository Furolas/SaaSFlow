import supabase from "../config/supabase.js";

class CustomerRepository {
  /**
   * Şirketin aktif müşterilerini getirir.
   */
  async getCustomers(
    companyId,
    page,
    limit,
    search,
    sort,
    order,
    lead,
    city,
    country,
  ) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("customers")
      .select(
        `
          *,
          leads(count)
        `,
        {
          count: "exact",
        },
      )
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,company_name.ilike.%${search}%`,
      );
    }

    if (city) {
      query = query.ilike("city", `%${city}%`);
    }

    if (country) {
      query = query.ilike("country", `%${country}%`);
    }

    if (sort !== "leads_count") {
      query = query.order(sort, {
        ascending: order === "asc",
      });
    }

    const { data, count, error } = await query.range(from, to);

    if (error) {
      throw error;
    }

    let formattedData = (data ?? []).map((customer) => ({
      ...customer,
      leads_count: customer.leads?.[0]?.count || 0,
    }));

    if (sort === "leads_count") {
      formattedData.sort((a, b) => {
        return order === "asc"
          ? a.leads_count - b.leads_count
          : b.leads_count - a.leads_count;
      });
    }

    if (lead === "has") {
      formattedData = formattedData.filter(
        (customer) => customer.leads_count > 0,
      );
    }

    if (lead === "none") {
      formattedData = formattedData.filter(
        (customer) => customer.leads_count === 0,
      );
    }

    const total = count ?? 0;

    return {
      data: formattedData,
      pagination: {
        total,
        page,
        limit,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  /**
   * Aktif müşteriyi ID ve şirket bilgisiyle getirir.
   */
  async getCustomerById(customerId, companyId) {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", customerId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Yeni müşteri oluşturur.
   */
  async createCustomer(customerData) {
    const payload = {
      company_id: customerData.company_id,
      full_name: customerData.full_name,
      email: customerData.email || null,
      phone: customerData.phone || null,
      company_name: customerData.company_name || null,
      notes: customerData.notes || null,
      website: customerData.website || null,
      city: customerData.city || null,
      country: customerData.country || null,
      tax_number: customerData.tax_number || null,
      created_by: customerData.created_by,
    };

    const { data, error } = await supabase
      .from("customers")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Müşteriyi yalnızca ait olduğu şirket içerisinde günceller.
   */
  async updateCustomer(customerId, companyId, customerData) {
    const payload = {
      full_name: customerData.full_name,
      email: customerData.email || null,
      phone: customerData.phone || null,
      company_name: customerData.company_name || null,
      notes: customerData.notes || null,
      website: customerData.website || null,
      city: customerData.city || null,
      country: customerData.country || null,
      tax_number: customerData.tax_number || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("customers")
      .update(payload)
      .eq("id", customerId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Müşteriyi soft delete ile siler.
   */
  async deleteCustomer(customerId, companyId) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("customers")
      .update({
        deleted_at: now,
        updated_at: now,
      })
      .eq("id", customerId)
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Filtre seçeneklerini getirir.
   */
  async getFilters(companyId) {
    const { data, error } = await supabase
      .from("customers")
      .select("city, country")
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (error) {
      throw error;
    }

    const cities = [
      ...new Set((data ?? []).map((item) => item.city).filter(Boolean)),
    ].sort();

    const countries = [
      ...new Set((data ?? []).map((item) => item.country).filter(Boolean)),
    ].sort();

    return {
      cities,
      countries,
    };
  }

  /**
   * Şehirleri getirir.
   */
  async getCities(companyId) {
    const { data, error } = await supabase
      .from("customers")
      .select("city")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .not("city", "is", null);

    if (error) {
      throw error;
    }

    return [
      ...new Set((data ?? []).map((item) => item.city).filter(Boolean)),
    ].sort();
  }

  /**
   * Ülkeleri getirir.
   */
  async getCountries(companyId) {
    const { data, error } = await supabase
      .from("customers")
      .select("country")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .not("country", "is", null);

    if (error) {
      throw error;
    }

    return [
      ...new Set((data ?? []).map((item) => item.country).filter(Boolean)),
    ].sort();
  }

  /**
   * Şirket içerisinde e-posta kontrolü yapar.
   */
  async findByEmail(companyId, email) {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("company_id", companyId)
      .eq("email", email)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Şirket içerisinde telefon kontrolü yapar.
   */
  async findByPhone(companyId, phone) {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("company_id", companyId)
      .eq("phone", phone)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Müşteri seçim ve arama alanları için sonuç getirir.
   */
  async searchCustomers(companyId, search = "") {
    let query = supabase
      .from("customers")
      .select("id, full_name, company_name")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .limit(20);

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,company_name.ilike.%${search}%`,
      );
    }

    const { data, error } = await query.order("full_name", {
      ascending: true,
    });

    if (error) {
      throw error;
    }

    return data ?? [];
  }
}

export default new CustomerRepository();
