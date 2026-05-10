import axios from "axios";
import { getAccessToken } from "../../auth/services/authStorage";
import { API_BASE_URL } from "../config/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

API.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getNotifications = () => API.get("/notifications/");
export const markAsRead = (id) => API.post(`/notifications/${id}/read`);
export const markAllAsRead = () => API.post("/notifications/read-all");
