import api from "../api/axios.js";
class UserService {
  async getAll(params = {}) {
    const response = await api.get("/users", {
      params,
    });

    return response.data;
  }

  async getById(userId) {
    const response = await api.get(`/users/${userId}`);

    return response.data;
  }

  async create(payload) {
    const response = await api.post("/users", payload);

    return response.data;
  }

  async update(userId, payload) {
    const response = await api.put(`/users/${userId}`, payload);

    return response.data;
  }

  async updateStatus(userId, status) {
    const response = await api.patch(`/users/${userId}/status`, {
      status,
    });

    return response.data;
  }

  async remove(userId) {
    const response = await api.delete(`/users/${userId}`);

    return response.data;
  }
  async getDeleted(params = {}) {
    const response = await api.get("/users/deleted", {
      params,
    });

    return response.data;
  }

  async restore(userId) {
    const response = await api.patch(`/users/${userId}/restore`);

    return response.data;
  }
}

export default new UserService();
