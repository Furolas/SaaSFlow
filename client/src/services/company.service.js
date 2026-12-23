import api from "@/api/axios";

export const getCurrentCompany = async () => {
  const response = await api.get("/companies/me");

  return response.data.data;
};

export const getCompanyById = async (id) => {
  const response = await api.get(`/companies/${id}`);

  return response.data.data;
};

export const createCompany = async (payload) => {
  const response = await api.post("/companies", payload);

  return response.data.data;
};

export const updateCompany = async (id, payload) => {
  const response = await api.put(`/companies/${id}`, payload);

  return response.data.data;
};

export const deleteCompany = async (id) => {
  const response = await api.delete(`/companies/${id}`);

  return response.data;
};

export const getCompanies = async () => {
  const response = await api.get("/companies");

  return response.data.data;
};
