import api from "../api/axios.js";

class AuditService {
  async getAll(params = {}) {
    const response = await api.get("/audit", {
      params,
    });

    return response.data;
  }

  async getById(logId) {
    const response = await api.get(`/audit/${logId}`);

    return response.data;
  }
}

export default new AuditService();
