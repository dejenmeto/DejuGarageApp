import api from "./auth.service";

export const orderService = {
  getAll: async () => {
    const response = await api.get("/orders");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  getByHash: async (hash) => {
    const response = await api.get(`/orders/hash/${hash}`);
    return response.data;
  },

  create: async (orderData) => {
    const response = await api.post("/orders", orderData);
    return response.data;
  },

  update: async (id, orderData) => {
    const response = await api.put(`/orders/${id}`, orderData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },

  search: async (query) => {
    const response = await api.get(
      `/orders/search?query=${encodeURIComponent(query)}`
    );
    return response.data;
  },

  updateStatus: async (id, statusData) => {
    const response = await api.put(`/orders/${id}/status`, statusData);
    return response.data;
  },

  getServices: async (orderId) => {
    const response = await api.get(`/orders/${orderId}/services`);
    return response.data;
  },

  addService: async (orderId, serviceId) => {
    const response = await api.post(`/orders/${orderId}/services`, {
      serviceId,
    });
    return response.data;
  },

  updateService: async (serviceId, completed) => {
    const response = await api.put(`/orders/services/${serviceId}`, {
      completed,
    });
    return response.data;
  },
};
