import api from "@/api/axios";

export const getLeads = async (
  page = 1,
  limit = 10,
  search = "",
  sort = "created_at",
  order = "desc",
  status = "",
  source = "",
  assignedTo = "",
) => {
  const response = await api.get("/leads", {
    params: {
      page,
      limit,
      search,
      sort,
      order,
      status,
      source,
      assignedTo,
    },
  });

  return response.data;
};

export const getLeadPipeline = async (
  search = "",
  status = "",
  source = "",
  assignedTo = "",
) => {
  const response = await api.get("/leads/pipeline", {
    params: {
      search,
      status,
      source,
      assignedTo,
    },
  });

  return response.data.data;
};

export const getLeadById = async (id) => {
  const response = await api.get(`/leads/${id}`);

  return response.data.data;
};

export const createLead = async (payload) => {
  const response = await api.post("/leads", payload);

  return response.data.data;
};

export const updateLead = async (id, payload) => {
  const response = await api.put(`/leads/${id}`, payload);

  return response.data.data;
};

export const deleteLead = async (id) => {
  const response = await api.delete(`/leads/${id}`);

  return response.data;
};

export const getLeadSources = async () => {
  const response = await api.get("/leads/sources");

  return response.data.data;
};

export const updateLeadStatus = async (id, status) => {
  const res = await api.patch(`/leads/${id}`, {
    status,
  });

  return res.data;
};

export const getLeadActivities = async (id) => {
  const response = await api.get(`/leads/${id}/activities`);

  return response.data.data;
};

export const createLeadActivity = async (id, payload) => {
  const response = await api.post(`/leads/${id}/activities`, payload);

  return response.data.data;
};
