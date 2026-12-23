import { defineStore } from "pinia";

import {
  getCompanies,
  getCurrentCompany,
  createCompany,
  updateCompany,
  deleteCompany,
} from "@/services/company.service";

export const useCompanyStore = defineStore("company", {
  state: () => ({
    companies: [],
    company: null,
    loading: false,
  }),

  getters: {
    hasCompany: (state) => !!state.company,

    companyName: (state) => state.company?.name || "",

    companyLogo: (state) => state.company?.logo_url || "",

    companyId: (state) => state.company?.id || null,

    companyList: (state) => state.companies,
  },

  actions: {
    // Şirket listesini getir
    async fetchCompanies() {
      try {
        this.loading = true;

        this.companies = await getCompanies();
      } finally {
        this.loading = false;
      }
    },

    // Aktif şirketi getir
    async fetchCompany() {
      try {
        this.loading = true;

        this.company = await getCurrentCompany();
      } finally {
        this.loading = false;
      }
    },

    // Yeni şirket oluştur
    async createNewCompany(payload) {
      try {
        this.loading = true;

        await createCompany(payload);

        await this.fetchCompanies();
      } finally {
        this.loading = false;
      }
    },

    // Güncelle
    async saveCompany(payload) {
      if (!this.company) return;

      try {
        this.loading = true;

        this.company = await updateCompany(this.company.id, payload);

        await this.fetchCompanies();
      } finally {
        this.loading = false;
      }
    },

    // Sil
    async removeCompany(id) {
      try {
        this.loading = true;

        await deleteCompany(id);

        this.companies = this.companies.filter((c) => c.id !== id);
      } finally {
        this.loading = false;
      }
    },

    clearCompany() {
      this.company = null;
      this.companies = [];
    },
  },
});
