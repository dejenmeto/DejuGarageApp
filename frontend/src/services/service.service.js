import api from "./auth.service";

export const serviceService = {
  getAll: async () => {
    const response = await api.get("/services");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },

  create: async (serviceData) => {
    const response = await api.post("/services", serviceData);
    return response.data;
  },

  update: async (id, serviceData) => {
    const response = await api.put(`/services/${id}`, serviceData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/services/${id}`);
    return response.data;
  },

  search: async (query) => {
    const response = await api.get(
      `/services/search?query=${encodeURIComponent(query)}`
    );
    return response.data;
  },
};
