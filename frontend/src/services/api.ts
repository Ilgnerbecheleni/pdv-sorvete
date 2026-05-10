import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const api = axios.create({ baseURL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pdv_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (resp) => {
    // Backend returns { ok, data, message }. Unwrap .data when present.
    const body = resp.data;
    if (body && typeof body === "object" && "ok" in body) {
      if (body.ok === false) {
        return Promise.reject(new Error(body.message || "Erro desconhecido"));
      }
      resp.data = body.data ?? body;
    }
    return resp;
  },
  (error: AxiosError<any>) => {
    const status = error.response?.status;
    const msg =
      error.response?.data?.message ||
      error.message ||
      "Erro ao comunicar com o servidor";

    if (status === 401) {
      localStorage.removeItem("pdv_token");
      localStorage.removeItem("pdv_user");
      if (!window.location.pathname.startsWith("/login")) {
        toast.error("Sessão expirada. Faça login novamente.");
        window.location.href = "/login";
      }
    }
    return Promise.reject(new Error(msg));
  }
);
