import axios from "axios";
import { API_BASE_URL } from "../../shared/config/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

export const getListings = () => {
  return API.get("/listings");
};

export const getProductDetail = (intakeId) => {
  return API.get(`/products/${intakeId}`);
};

export default API;
