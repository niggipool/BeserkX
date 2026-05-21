import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.DEV
    ? `http://${window.location.hostname}:5000/api`
    : `${import.meta.env.VITE_API_URL}/api`,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("BerserkX_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("BerserkX_token");
      localStorage.removeItem("BerserkX_user");
    }
    return Promise.reject(err);
  },
);

export default API;
