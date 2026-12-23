import api from "@/api/axios";

const billingService = {
  async getOverview() {
    const response = await api.get("/billing/overview");

    return response.data;
  },
  async subscribeFree(planId) {
    const response = await api.post("/billing/subscribe/free", {
      planId,
    });

    return response.data;
  },
  async changePlan(planId) {
    const response = await api.patch("/billing/subscription/change-plan", {
      planId,
    });

    return response.data;
  },

  async createEnterpriseRequest(payload) {
    const response = await api.post("/billing/enterprise-request", payload);

    return response.data;
  },

  async cancelPlanChange() {
    const response = await api.patch(
      "/billing/subscription/cancel-plan-change",
    );

    return response.data;
  },
};

export default billingService;
