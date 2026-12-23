import api from "../api/axios.js";

class TeamService {
  async getAll(params = {}) {
    const response = await api.get("/teams", {
      params,
    });

    return response.data;
  }
  
  async getMyTeams() {
    const response = await api.get("/teams/my");

    return response.data;
  }

  async getDeleted(params = {}) {
    const response = await api.get("/teams/deleted", {
      params,
    });

    return response.data;
  }

  async getById(teamId) {
    const response = await api.get(`/teams/${teamId}`);

    return response.data;
  }

  async create(payload) {
    const response = await api.post("/teams", payload);

    return response.data;
  }

  async update(teamId, payload) {
    const response = await api.put(`/teams/${teamId}`, payload);

    return response.data;
  }

  async remove(teamId) {
    const response = await api.delete(`/teams/${teamId}`);

    return response.data;
  }

  async restore(teamId) {
    const response = await api.patch(`/teams/${teamId}/restore`);

    return response.data;
  }

  async getMembers(teamId) {
    const response = await api.get(`/teams/${teamId}/members`);

    return response.data;
  }

  async addMember(teamId, profileId) {
    const response = await api.post(`/teams/${teamId}/members`, {
      profile_id: profileId,
    });

    return response.data;
  }

  async removeMember(teamId, profileId) {
    const response = await api.delete(`/teams/${teamId}/members/${profileId}`);

    return response.data;
  }
}

export default new TeamService();
