import customerRepository from "../repositories/customer.repository.js";
import ApiError from "../utils/ApiError.js";
import quotaService from "./quota.service.js";
import notificationService from "./notification.service.js";

class CustomerService {
  /**
   * Şirketin müşterileri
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
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return customerRepository.getCustomers(
      companyId,
      page,
      limit,
      search,
      sort,
      order,
      lead,
      city,
      country,
    );
  }

  /**
   * ID ile müşteri getir
   */
  async getCustomerById(customerId, companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!customerId) {
      throw new ApiError("Müşteri kimliği zorunludur.", 400);
    }

    const customer = await customerRepository.getCustomerById(
      customerId,
      companyId,
    );

    if (!customer) {
      throw new ApiError("Müşteri bulunamadı.", 404);
    }

    return customer;
  }

  /**
   * Yeni müşteri oluştur
   */
  async createCustomer(customerData, profile) {
    const companyId = profile?.company_id;

    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    await quotaService.assertCustomerLimit(companyId);

    const fullName = customerData?.full_name?.trim();

    if (!fullName) {
      throw new ApiError("Müşteri adı zorunludur.", 400);
    }

    if (customerData.email) {
      const existingEmail = await customerRepository.findByEmail(
        companyId,
        customerData.email,
      );

      if (existingEmail) {
        throw new ApiError("Bu email zaten kayıtlı.", 400);
      }
    }

    if (customerData.phone) {
      const existingPhone = await customerRepository.findByPhone(
        companyId,
        customerData.phone,
      );

      if (existingPhone) {
        throw new ApiError("Bu telefon zaten kayıtlı.", 400);
      }
    }

    const createData = {
      ...customerData,
      full_name: fullName,
      company_id: companyId,
      created_by: profile.id,
    };

    const createdCustomer = await customerRepository.createCustomer(createData);

    try {
      await notificationService.createNotification({
        companyId,
        profileId: profile.id,
        title: "Yeni müşteri oluşturuldu",
        message: `${fullName} başarıyla müşteri olarak eklendi.`,
        type: "success",
        link: `/customers/${createdCustomer.id}`,
      });
    } catch (error) {
      console.error("CUSTOMER CREATE NOTIFICATION ERROR:", error.message);
    }

    return createdCustomer;
  }

  /**
   * Güncelle
   */
  async updateCustomer(customerId, customerData, companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!customerId) {
      throw new ApiError("Müşteri kimliği zorunludur.", 400);
    }

    const existingCustomer = await customerRepository.getCustomerById(
      customerId,
      companyId,
    );

    if (!existingCustomer) {
      throw new ApiError("Müşteri bulunamadı.", 404);
    }

    const fullName = customerData?.full_name?.trim();

    if (!fullName) {
      throw new ApiError("Müşteri adı zorunludur.", 400);
    }

    if (customerData.email && customerData.email !== existingCustomer.email) {
      const existingEmail = await customerRepository.findByEmail(
        companyId,
        customerData.email,
      );

      if (existingEmail && existingEmail.id !== customerId) {
        throw new ApiError("Bu email zaten kayıtlı.", 400);
      }
    }

    if (customerData.phone && customerData.phone !== existingCustomer.phone) {
      const existingPhone = await customerRepository.findByPhone(
        companyId,
        customerData.phone,
      );

      if (existingPhone && existingPhone.id !== customerId) {
        throw new ApiError("Bu telefon zaten kayıtlı.", 400);
      }
    }

    const updateData = {
      ...customerData,
      full_name: fullName,
    };

    const updatedCustomer = await customerRepository.updateCustomer(
      customerId,
      companyId,
      updateData,
    );

    if (!updatedCustomer) {
      throw new ApiError("Müşteri güncellenemedi.", 400);
    }

    return updatedCustomer;
  }

  /**
   * Sil
   */
  async deleteCustomer(customerId, companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!customerId) {
      throw new ApiError("Müşteri kimliği zorunludur.", 400);
    }

    const existingCustomer = await customerRepository.getCustomerById(
      customerId,
      companyId,
    );

    if (!existingCustomer) {
      throw new ApiError("Müşteri bulunamadı.", 404);
    }

    const deletedCustomer = await customerRepository.deleteCustomer(
      customerId,
      companyId,
    );

    if (!deletedCustomer) {
      throw new ApiError("Müşteri silinemedi.", 400);
    }

    return deletedCustomer;
  }

  async getCities(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return customerRepository.getCities(companyId);
  }

  async getCountries(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return customerRepository.getCountries(companyId);
  }

  /**
   * Filtre seçenekleri
   */
  async getFilters(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return customerRepository.getFilters(companyId);
  }

  async searchCustomers(companyId, search) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return customerRepository.searchCustomers(companyId, search);
  }
}

export default new CustomerService();

