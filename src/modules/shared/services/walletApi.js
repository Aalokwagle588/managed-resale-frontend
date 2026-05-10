import { API_BASE_URL } from "../config/api";

export const getWalletBalance = async (token) => {
  const res = await fetch(`${API_BASE_URL}/wallet/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch wallet balance");
  }

  return res.json();
};

export const getWalletTransactions = async (token, skip = 0, limit = 20) => {
  const res = await fetch(`${API_BASE_URL}/wallet/transactions?skip=${skip}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch transactions");
  }

  return res.json();
};
