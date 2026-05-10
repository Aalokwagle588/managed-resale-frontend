import axios from "axios";
import { getAccessToken } from "../../auth/services/authStorage";
import { API_BASE_URL } from "../../shared/config/api";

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

// SELLER - CREATE INTAKE
export const createIntake = (data) => API.post("/seller/intake", data);

// SELLER - UPLOAD IMAGE
export const uploadImage = (formData) =>
  API.post("/seller/upload-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// SELLER - GET OWN INTAKES WITH LATEST OFFER DETAILS
export const getSellerIntakes = () => API.get("/seller/intakes");

// SELLER - ACCEPT OFFER
export const acceptSellerOffer = (intakeId) =>
  API.post(`/seller/intakes/${intakeId}/accept-offer`);

// SELLER - REJECT OFFER
export const rejectSellerOffer = (intakeId) =>
  API.post(`/seller/intakes/${intakeId}/reject-offer`);

export default API;
