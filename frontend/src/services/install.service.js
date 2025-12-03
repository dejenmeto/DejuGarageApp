import api from "./auth.service";

export const installService = {
  checkDatabase: async () => {
    const response = await api.get("/install/check");
    return response.data;
  },

  setupDatabase: async () => {
    const response = await api.post("/install/setup");
    return response.data;
  },
};
