import companyRepository from "../repositories/company.repository.js";
import ApiError from "../utils/ApiError.js";

class CompanyService {
  /**
   * Giriş yapan çalışanın bağlı olduğu şirketi getirir.
   */
  async getCurrentCompany(userId) {
    if (!userId) {
      throw new ApiError("Kullanıcı kimliği zorunludur.", 400);
    }

    const company = await companyRepository.getCurrentCompany(userId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return company;
  }

  /**
   * Aktif şirketi ID ile getirir.
   */
  async getCompanyById(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket kimliği zorunludur.", 400);
    }

    const company = await companyRepository.getCompanyById(companyId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return company;
  }

  /**
   * Yeni şirket oluşturur.
   */
  async createCompany(companyData) {
    const name = companyData?.name?.trim();

    if (!name) {
      throw new ApiError("Şirket adı zorunludur.", 400);
    }

    const createdCompany = await companyRepository.createCompany({
      ...companyData,
      name,
    });

    if (!createdCompany) {
      throw new ApiError("Şirket oluşturulamadı.", 400);
    }

    return createdCompany;
  }

  /**
   * Şirket bilgilerini günceller.
   */
  async updateCompany(companyId, companyData) {
    if (!companyId) {
      throw new ApiError("Şirket kimliği zorunludur.", 400);
    }

    const existingCompany = await companyRepository.getCompanyById(companyId);

    if (!existingCompany) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const updateData = {
      ...companyData,
    };

    if (companyData.name !== undefined) {
      const name = companyData.name?.trim();

      if (!name) {
        throw new ApiError("Şirket adı boş olamaz.", 400);
      }

      updateData.name = name;
    }

    const updatedCompany = await companyRepository.updateCompany(
      companyId,
      updateData,
    );

    if (!updatedCompany) {
      throw new ApiError("Şirket güncellenemedi.", 400);
    }

    return updatedCompany;
  }

  /**
   * Şirketi soft delete ile siler.
   */
  async deleteCompany(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket kimliği zorunludur.", 400);
    }

    const existingCompany = await companyRepository.getCompanyById(companyId);

    if (!existingCompany) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const deletedCompany = await companyRepository.deleteCompany(companyId);

    if (!deletedCompany) {
      throw new ApiError("Şirket silinemedi.", 400);
    }

    return deletedCompany;
  }

  /**
   * Giriş yapan çalışanın şirketini liste formatında getirir.
   */
  async getCompanies(companyId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return companyRepository.getCompanies(companyId);
  }
}

export default new CompanyService();

