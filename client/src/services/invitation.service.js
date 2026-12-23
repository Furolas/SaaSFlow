import api from "@/api/axios";

const invitationService = {
  async createInvitation(payload) {
    const response = await api.post("/invitations", payload);

    return response.data;
  },

  async getInvitation(token) {
    const response = await api.get(`/invitations/${token}`);

    return response.data;
  },

  async registerWithInvitation(token, payload) {
    const response = await api.post(`/invitations/${token}/register`, payload);

    return response.data;
  },
};

export default invitationService;
