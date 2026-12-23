import api from "../api/axios.js";

class PlatformService {
  async me() {
    const response = await api.get("/platform/me");

    return response.data;
  }

  async getDashboard() {
    const response = await api.get("/platform/dashboard");

    return response.data;
  }

  async getCompanies(params = {}) {
    const response = await api.get("/platform/companies", {
      params,
    });

    return response.data;
  }

  async getCompanyById(companyId) {
    const response = await api.get(`/platform/companies/${companyId}`);

    return response.data;
  }
  async getDashboardActivity(days = 30) {
    const response = await api.get("/platform/dashboard/activity", {
      params: {
        days,
      },
    });

    return response.data;
  }
  async getDashboardRecent() {
    const response = await api.get("/platform/dashboard/recent");

    return response.data;
  }

  async getPlans() {
    const response = await api.get("/platform/plans");

    return response.data;
  }

  async createPlan(payload) {
    const response = await api.post("/platform/plans", payload);

    return response.data;
  }

  async updatePlan(planId, payload) {
    const response = await api.put(`/platform/plans/${planId}`, payload);

    return response.data;
  }

  async updatePlanStatus(planId, status) {
    const response = await api.patch(`/platform/plans/${planId}/status`, {
      status,
    });

    return response.data;
  }

  async deletePlan(planId) {
    const response = await api.delete(`/platform/plans/${planId}`);

    return response.data;
  }

  async getSubscriptions(params = {}) {
    const response = await api.get("/platform/subscriptions", {
      params,
    });

    return response.data;
  }

  async createSubscription(payload) {
    const response = await api.post("/platform/subscriptions", payload);

    return response.data;
  }

  async updateSubscription(subscriptionId, payload) {
    const response = await api.put(
      `/platform/subscriptions/${subscriptionId}`,
      payload,
    );

    return response.data;
  }

  async cancelSubscription(subscriptionId, payload = {}) {
    const response = await api.patch(
      `/platform/subscriptions/${subscriptionId}/cancel`,
      payload,
    );

    return response.data;
  }
  async getQuotas() {
    const response = await api.get("/platform/quotas");

    return response.data;
  }

  async getAuditLogs(params = {}) {
    const response = await api.get("/platform/audit-logs", {
      params,
    });

    return response.data;
  }

  async getEnterpriseRequests(params = {}) {
    const response = await api.get("/platform/enterprise-requests", {
      params,
    });

    return response.data;
  }

  async createEnterpriseContract(payload) {
    const response = await api.post("/platform/enterprise-contracts", payload);

    return response.data;
  }

  async getEnterpriseContractByRequestId(requestId) {
    const response = await api.get(
      `/platform/enterprise-contracts/request/${requestId}`,
    );

    return response.data;
  }

  async activateEnterpriseContract(contractId) {
    const response = await api.post(
      `/platform/enterprise-contracts/${contractId}/activate`,
    );

    return response.data;
  }

  async activateEnterpriseContract(contractId) {
    const response = await api.post(
      `/platform/enterprise-contracts/${contractId}/activate`,
    );

    return response.data;
  }

  async updateEnterpriseRequestStatus(requestId, status) {
    const response = await api.patch(
      `/platform/enterprise-requests/${requestId}/status`,
      {
        status,
      },
    );

    return response.data;
  }

  async getInvoices(params = {}) {
    const response = await api.get("/platform/invoices", {
      params,
    });

    return response.data;
  }

  async createInvoice(payload) {
    const response = await api.post("/platform/invoices", payload);

    return response.data;
  }

  async updateInvoice(invoiceId, payload) {
    const response = await api.put(`/platform/invoices/${invoiceId}`, payload);

    return response.data;
  }

  async updateInvoiceStatus(invoiceId, status) {
    const response = await api.patch(`/platform/invoices/${invoiceId}/status`, {
      status,
    });

    return response.data;
  }

  async getSettings() {
    const response = await api.get("/platform/settings");

    return response.data;
  }

  async updateSettings(payload) {
    const response = await api.put("/platform/settings", payload);

    return response.data;
  }
}

export default new PlatformService();
