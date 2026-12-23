import api from "@/api/axios";

export const getCustomers = async (
  page = 1,
  limit = 10,
  search = "",
  sort = "created_at",
  order = "desc",
  lead = "all",
  city = "",
  country = "",
) => {
  const response = await api.get("/customers", {
    params: {
      page,
      limit,
      search,
      sort,
      order,
      lead,
      city,
      country,
    },
  });

  return response.data;
};

export const getCustomer = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data.data;
};

export const createCustomer = async (payload) => {
  const response = await api.post("/customers", payload);
  return response.data.data;
};

export const updateCustomer = async (id, payload) => {
  const response = await api.put(`/customers/${id}`, payload);
  return response.data.data;
};

export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};

export const getCustomerFilters = async () => {
  const response = await api.get("/customers/filters");
  return response.data.data;
};

export const searchCustomers = async (search = "") => {
  const response = await api.get("/customers/search", {
    params: {
      search,
    },
  });

  return response.data.data;
};
