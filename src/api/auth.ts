import axios from "axios";

const API = import.meta.env.VITE_API_URL;

// instancia base
const api = axios.create({
  baseURL: API,
});

export const login = async (COD_CLIENTE: string, password: string) => {
  const res = await api.post("/auth/login/", { COD_CLIENTE, password });
  return res.data;
};

export const register = async (data: any) => {
  const res = await api.post("/auth/register/", data);
  return res.data;
};

export const getMe = async (token: string) => {
  const res = await api.get("/auth/me/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const changePassword = async (token: string, payload: any) => {
  const res = await api.put("/auth/change-password/", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
