import api from "./auth.service";

export const customerService = {
  getAll: async () => {
    const response = await api.get("/customers");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  create: async (customerData) => {
    const response = await api.post("/customers", customerData);
    return response.data;
  },

  update: async (id, customerData) => {
    const response = await api.put(`/customers/${id}`, customerData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },

  search: async (query) => {
    const response = await api.get(
      `/customers/search?query=${encodeURIComponent(query)}`
    );
    return response.data;
  },

  getVehicles: async (customerId) => {
    const response = await api.get(`/customers/${customerId}/vehicles`);
    return response.data;
  },

  addVehicle: async (customerId, vehicleData) => {
    const response = await api.post(
      `/customers/${customerId}/vehicles`,
      vehicleData
    );
    return response.data;
  },

  updateVehicle: async (vehicleId, vehicleData) => {
    const response = await api.put(
      `/customers/vehicles/${vehicleId}`,
      vehicleData
    );
    return response.data;
  },

  deleteVehicle: async (vehicleId) => {
    const response = await api.delete(`/customers/vehicles/${vehicleId}`);
    return response.data;
  },
};
