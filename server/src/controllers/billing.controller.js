import billingService from "../services/billing.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

class BillingController {
  overview = asyncHandler(async (req, res) => {
    const result = await billingService.getOverview(req.user.id);

    return res.json(
      ApiResponse.success("Faturalama özeti başarıyla alındı.", result),
    );
  });

  subscribeFree = asyncHandler(async (req, res) => {
    const { planId } = req.body;

    if (!planId) {
      throw new ApiError("planId zorunludur.", 400);
    }

    const subscription = await billingService.subscribeFree(
      req.user.id,
      planId,
    );

    return res
      .status(201)
      .json(
        ApiResponse.success(
          "Ücretsiz abonelik başarıyla etkinleştirildi.",
          subscription,
        ),
      );
  });

  changeSubscriptionPlan = asyncHandler(async (req, res) => {
    const { planId } = req.body;

    if (!planId) {
      throw new ApiError("planId zorunludur.", 400);
    }

    const result = await billingService.changeSubscriptionPlan(
      req.user.id,
      planId,
    );

    return res.json(
      ApiResponse.success("Abonelik planı başarıyla değiştirildi.", result),
    );
  });

  createEnterpriseRequest = asyncHandler(async (req, res) => {
    const result = await billingService.createEnterpriseRequest(
      req.user.id,
      req.body,
    );

    return res
      .status(201)
      .json(
        ApiResponse.success(
          "Enterprise iletişim talebi başarıyla oluşturuldu.",
          result,
        ),
      );
  });

  cancelScheduledPlanChange = asyncHandler(async (req, res) => {
    const result = await billingService.cancelScheduledPlanChange(req.user.id);

    return res.json(
      ApiResponse.success(
        "Planlanan plan değişikliği başarıyla iptal edildi.",
        result,
      ),
    );
  });
}

export default new BillingController();
