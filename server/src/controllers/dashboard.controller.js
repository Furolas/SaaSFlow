import dashboardService from "../services/dashboard.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

class DashboardController {
  getDashboard = asyncHandler(async (req, res) => {
    const dashboard = await dashboardService.getDashboard(req.user.id);

    return res
      .status(200)
      .json(ApiResponse.success("Panel verileri başarıyla alındı", dashboard));
  });

  getLeadStatusChart = asyncHandler(async (req, res) => {
    const chart = await dashboardService.getLeadStatusChart(req.user.id);

    return res
      .status(200)
      .json(
        ApiResponse.success("Potansiyel müşteri durum grafiği başarıyla alındı", chart),
      );
  });

  async getPipelineChart(req, res, next) {
    try {
      const data = await dashboardService.getPipelineChart(req.user.id);

      res.json({
        success: true,
        message: "Huni grafiği başarıyla alındı",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  getMonthlySalesChart = asyncHandler(async (req, res) => {
    const data = await dashboardService.getMonthlySalesChart(req.user.id);

    return res
      .status(200)
      .json(
        ApiResponse.success("Aylık satış grafiği başarıyla alındı", data),
      );
  });
}

export default new DashboardController();

