import axios from "axios";
import { API_BASE_URL } from "../../shared/config/api";
import { getAccessToken } from "./authStorage";

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const signupRequest = (payload) => API.post("/auth/signup", payload);
export const loginRequest = (payload) => API.post("/auth/login", payload);
export const meRequest = () => API.get("/auth/me");
export const requestOtp = (payload) => API.post("/auth/request-otp", payload);
export const verifyOtp = (payload) => API.post("/auth/verify-otp", payload);
export const googleIdentityRequest = (payload) => API.post("/auth/google/identity", payload);
export const googleLoginRequest = (payload) => API.post("/auth/google/login", payload);

export default API;
