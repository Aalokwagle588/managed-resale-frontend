const STORAGE_PREFIX = "managed-resale-buyer-v2";

function getStorageKey(userKey) {
  return `${STORAGE_PREFIX}:${userKey}`;
}

function getDefaultState() {
  return {
    savedItems: [],
    cartItems: [],
    addresses: [],
    paymentMethods: [
      {
        id: "esewa",
        type: "wallet",
        label: "eSewa Wallet",
        detail: "Fast local wallet payment",
        isDefault: true,
      },
      {
        id: "khalti",
        type: "wallet",
        label: "Khalti",
        detail: "Pay with Khalti gateway",
        isDefault: false,
      },
      {
        id: "cod",
        type: "cash",
        label: "Cash on Delivery",
        detail: "Pay when your order arrives",
        isDefault: false,
      },
    ],
    orders: [],
    checkoutItem: null,
    checkoutItems: [],
  };
}

export function loadBuyerState(userKey) {
  if (typeof window === "undefined" || !userKey) return getDefaultState();

  try {
    const raw = window.localStorage.getItem(getStorageKey(userKey));
    if (!raw) return getDefaultState();
    return {
      ...getDefaultState(),
      ...JSON.parse(raw),
    };
  } catch (error) {
    console.error("Failed to load buyer state", error);
    return getDefaultState();
  }
}

export function saveBuyerState(userKey, state) {
  if (typeof window === "undefined" || !userKey) return;
  window.localStorage.setItem(getStorageKey(userKey), JSON.stringify(state));
}

export function clearBuyerState(userKey) {
  if (typeof window === "undefined" || !userKey) return;
  window.localStorage.removeItem(getStorageKey(userKey));
}
