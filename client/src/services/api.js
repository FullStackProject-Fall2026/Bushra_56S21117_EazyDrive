import axios from "axios";

// the same address as the server (PORT in server/.env)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3003",
});

// every request carries the saved token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// an expired token (401 while logged in) sends the user back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

// the message the server sent, or a default
export const errorMessage = (error, fallback) =>
  error.response?.data?.message ||
  (error.request ? "Cannot reach the server" : fallback);

export default api;