import { defineStore } from "pinia";

import platformService from "@/services/platform.service.js";

export const useAppStore = defineStore("app", {
  state: () => ({
    platformSettings: null,
    settingsLoading: false,
    settingsLoaded: false,
  }),

  getters: {
    timezone: (state) =>
      state.platformSettings?.default_timezone || "Europe/Istanbul",

    currency: (state) => state.platformSettings?.default_currency || "TRY",

    siteName: (state) => state.platformSettings?.site_name || "SaaS",
  },

  actions: {
    async loadPlatformSettings(force = false) {
      if (this.settingsLoaded && !force) {
        return this.platformSettings;
      }

      this.settingsLoading = true;

      try {
        const response = await platformService.getSettings();

        this.platformSettings = response.data;
        this.settingsLoaded = true;

        return this.platformSettings;
      } finally {
        this.settingsLoading = false;
      }
    },

    setPlatformSettings(settings) {
      this.platformSettings = settings;
      this.settingsLoaded = true;
    },
  },
});
