import api from "@/api/axios";

class AuthService {
  async login(credentials) {
    try {
      const { data } = await api.post("/auth/login", credentials);

      console.log("LOGIN RESPONSE:", data);

      return data;
    } catch (error) {
      console.error("LOGIN ERROR:", error.response?.data || error.message);

      throw error;
    }
  }

  async register(payload) {
    try {
      const { data } = await api.post("/auth/register", payload);

      return data;
    } catch (error) {
      console.error("REGISTER ERROR:", error.response?.data || error.message);

      throw error;
    }
  }

  async me() {
    try {
      const { data } = await api.get("/auth/me");

      return data;
    } catch (error) {
      console.error("ME ERROR:", error.response?.data || error.message);

      throw error;
    }
  }

  async updateProfile(payload) {
    try {
      const { data } = await api.patch("/auth/profile", payload);

      return data;
    } catch (error) {
      console.error(
        "UPDATE PROFILE ERROR:",
        error.response?.data || error.message,
      );

      throw error;
    }
  }

  async logout() {
    try {
      const { data } = await api.post("/auth/logout");

      return data;
    } catch (error) {
      console.error("LOGOUT ERROR:", error.response?.data || error.message);

      throw error;
    }
  }

  async changePassword(payload) {
    try {
      const { data } = await api.post("/auth/change-password", payload);

      return data;
    } catch (error) {
      console.error(
        "CHANGE PASSWORD ERROR:",
        error.response?.data || error.message,
      );

      throw error;
    }
  }
}

export default new AuthService();
