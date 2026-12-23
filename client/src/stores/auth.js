import { defineStore } from "pinia";

import AuthService from "@/services/auth.service";
import platformService from "@/services/platform.service";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null,
    profile: null,
    token: localStorage.getItem("access_token") || null,

    platformRole: null,
    permissions: [],

    loading: false,
    ready: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,

    isSuperAdmin: (state) => state.platformRole === "SUPER_ADMIN",

    tenantRoleCode: (state) => state.profile?.role?.code || null,

    hasPermission: (state) => (permission) =>
      state.permissions.includes(permission),
  },

  actions: {
    async loadPlatformRole() {
      try {
        const response = await platformService.me();

        this.platformRole = response.data?.platform_role || null;
      } catch (error) {
        /*
         * Tenant çalışan /platform/me isteğinde
         * 403 alır. Bu normal.
         */
        if (error.response?.status === 403) {
          this.platformRole = null;
          return;
        }

        throw error;
      }
    },

    async login(credentials) {
      this.loading = true;

      try {
        const response = await AuthService.login(credentials);

        const { access_token, user } = response.data;

        this.token = access_token;
        this.user = user;

        localStorage.setItem("access_token", access_token);

        const meResponse = await AuthService.me();

        this.user = meResponse.data?.user ?? user;
        this.profile = meResponse.data?.profile ?? null;

        this.permissions = (meResponse.data?.permissions ?? [])
          .map((permission) => permission.code)
          .filter(Boolean);

        await this.loadPlatformRole();

        this.ready = true;

        return response;
      } catch (error) {
        this.user = null;
        this.profile = null;
        this.token = null;
        this.platformRole = null;
        this.permissions = [];
        this.ready = true;

        localStorage.removeItem("access_token");

        throw error;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.user = null;
      this.profile = null;
      this.token = null;
      this.platformRole = null;
      this.permissions = [];
      this.ready = true;

      localStorage.removeItem("access_token");
    },

    setUser(user) {
      this.user = user;
    },

    setToken(token) {
      this.token = token;

      localStorage.setItem("access_token", token);
    },

    async initialize() {
      if (this.ready) {
        return;
      }

      this.loading = true;

      try {
        if (!this.token) {
          this.user = null;
          this.profile = null;
          this.platformRole = null;
          this.permissions = [];
          return;
        }

        const response = await AuthService.me();

        this.user = response.data?.user ?? null;
        this.profile = response.data?.profile ?? null;

        this.permissions = (response.data?.permissions ?? [])
          .map((permission) => permission.code)
          .filter(Boolean);

        await this.loadPlatformRole();
      } catch (error) {
        console.error("AUTH INITIALIZE ERROR:", error);

        this.user = null;
        this.profile = null;
        this.token = null;
        this.permissions = [];
        this.platformRole = null;

        localStorage.removeItem("access_token");
      } finally {
        this.loading = false;
        this.ready = true;
      }
    },
  },
});
