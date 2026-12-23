import authRepository from "../repositories/auth.repository.js";

class AuthService {
  async register(email, password) {
    return await authRepository.register(email, password);
  }

  async login(email, password) {
    return await authRepository.login(email, password);
  }

  async me(userId) {
    return await authRepository.getUserContext(userId);
  }

  async updateProfile(userId, data) {
    return await authRepository.updateProfile(userId, data);
  }

  async changePassword(user, { current_password, new_password }) {
    return await authRepository.changePassword(
      user,
      current_password,
      new_password,
    );
  }
}

export default new AuthService();
