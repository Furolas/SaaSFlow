import api from "@/api/axios";

export const getDashboard = async () => {
  const { data } = await api.get("/dashboard");

  return data.data;
};

export const getLeadStatusChart = async () => {
  const { data } = await api.get("/dashboard/lead-status");

  return data.data;
};

export const getPipelineChart = async () => {
  const { data } = await api.get("/dashboard/pipeline");

  return data.data;
};

export const getMonthlySalesChart = async () => {
  const response = await api.get("/dashboard/monthly-sales");

  return response.data.data;
};
