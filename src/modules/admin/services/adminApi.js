import axios from "axios";
import { getAccessToken } from "../../auth/services/authStorage";
import { API_BASE_URL } from "../../shared/config/api";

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

// GET ALL INTAKES
export const getAllIntakes = () => {
  return API.get("/admin/intakes");
};

// SEND OFFER
export const sendOffer = (id, price) => {
  return API.post(`/admin/intakes/${id}/send-offer`, {
    offer_price: price,
  });
};

// COMPLETE DEAL → creates listing
// Pass the real product name as title so the listing is never generic
export const completeDeal = (id, title) => {
  return API.post(`/admin/intakes/${id}/complete-deal`, { title: title || null });
};

// ORDER MANAGEMENT
export const getAllOrders = () => {
  return API.get("/orders/all"); // I need to add this route to backend
};

export const markProductReceived = (orderId, condition) => {
  return API.post(`/admin/orders/${orderId}/mark-product-received`, {
    received_condition: condition,
  });
};

export const verifyProduct = (orderId, passed, notes) => {
  return API.post(`/admin/orders/${orderId}/verify-product`, {
    passed,
    notes,
  });
};

export const confirmHandoverOtp = (orderId, otp) => {
  return API.post(`/admin/orders/${orderId}/confirm-handover-otp`, {
    otp_code: otp,
  });
};

export const releaseSellerFunds = (orderId) => {
  return API.post(`/admin/orders/${orderId}/release-seller-funds`);
};

// INTAKE SPECIFIC ACTIONS (for direct company purchase)
export const markIntakeReceived = (intakeId, condition) => {
  return API.post(`/admin/intakes/${intakeId}/mark-product-received`, {
    received_condition: condition,
  });
};

export const verifyIntake = (intakeId, passed, notes) => {
  return API.post(`/admin/intakes/${intakeId}/verify-product`, {
    passed,
    notes,
  });
};

export const confirmIntakeHandoverOtp = (intakeId, otp) => {
  return API.post(`/admin/intakes/${intakeId}/confirm-handover-otp`, {
    otp_code: otp,
  });
};

export const releaseIntakeSellerFunds = (intakeId) => {
  return API.post(`/admin/intakes/${intakeId}/release-seller-funds`);
};

export default API;
