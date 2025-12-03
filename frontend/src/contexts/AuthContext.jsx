import React, { createContext, useState, useContext, useEffect } from "react";
import { authService } from "../services/auth.service";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const profile = await authService.getProfile();
          setEmployee(profile.employee);
        } catch (error) {
          console.error("Error fetching profile:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const { token: newToken, employee: employeeData } = response;

      setToken(newToken);
      setEmployee(employeeData);
      localStorage.setItem("token", newToken);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    setEmployee(null);
    setToken(null);
    localStorage.removeItem("token");
  };

  const value = {
    employee,
    token,
    login,
    logout,
    loading,
    isAuthenticated: !!token && !!employee,
    isAdmin: employee?.company_role_name === "Admin",
    isManager: ["Admin", "Manager"].includes(employee?.company_role_name),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
