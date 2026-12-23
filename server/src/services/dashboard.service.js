import dashboardRepository from "../repositories/dashboard.repository.js";
import companyService from "./company.service.js";
import ApiError from "../utils/ApiError.js";

class DashboardService {
  async getDashboard(currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return await dashboardRepository.getStats(company.id);
  }

  async getLeadStatusChart(currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return await dashboardRepository.getLeadStatusChart(company.id);
  }

  async getPipelineChart(currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return await dashboardRepository.getPipelineChart(company.id);
  }

  async getMonthlySalesChart(currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return await dashboardRepository.getMonthlySalesChart(company.id);
  }
}

export default new DashboardService();

