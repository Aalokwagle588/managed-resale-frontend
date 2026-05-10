import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { loadBuyerState, saveBuyerState } from "../services/buyerStorage";

const BuyerAccountContext = createContext(null);

function normalizeList(items) {
  return Array.isArray(items) ? items : [];
}

export function BuyerAccountProvider({ children }) {
  const { user } = useAuth();
  const userKey = user?.email || null;
  const [state, setState] = useState(() => loadBuyerState(userKey));

  useEffect(() => {
    setState(loadBuyerState(userKey));
  }, [userKey]);

  useEffect(() => {
    if (!userKey) return;
    saveBuyerState(userKey, state);
  }, [state, userKey]);

  const value = useMemo(() => ({
    savedItems: normalizeList(state.savedItems),
    cartItems: normalizeList(state.cartItems),
    addresses: normalizeList(state.addresses),
    paymentMethods: normalizeList(state.paymentMethods),
    orders: normalizeList(state.orders),
    checkoutItem: state.checkoutItem || null,
    checkoutItems: normalizeList(state.checkoutItems),
    isSaved: (itemId) => normalizeList(state.savedItems).some((item) => item.id === itemId),
    isInCart: (itemId) => normalizeList(state.cartItems).some((item) => item.id === itemId),
    toggleSavedItem: (item) => {
      setState((prev) => {
        const exists = normalizeList(prev.savedItems).some((saved) => saved.id === item.id);
        return {
          ...prev,
          savedItems: exists
            ? normalizeList(prev.savedItems).filter((saved) => saved.id !== item.id)
            : [item, ...normalizeList(prev.savedItems)],
        };
      });
    },
    addToCart: (item) => {
      setState((prev) => {
        const exists = normalizeList(prev.cartItems).some((cartItem) => cartItem.id === item.id);
        if (exists) {
          return prev;
        }

        return {
          ...prev,
          cartItems: [item, ...normalizeList(prev.cartItems)],
        };
      });
    },
    removeFromCart: (itemId) => {
      setState((prev) => {
        const nextCartItems = normalizeList(prev.cartItems).filter((item) => item.id !== itemId);
        const nextCheckoutItems = normalizeList(prev.checkoutItems).filter((item) => item.id !== itemId);

        return {
          ...prev,
          cartItems: nextCartItems,
          checkoutItems: nextCheckoutItems,
          checkoutItem: prev.checkoutItem?.id === itemId ? nextCheckoutItems[0] || null : prev.checkoutItem,
        };
      });
    },
    setCheckoutItems: (items) => {
      const nextItems = normalizeList(items);
      setState((prev) => ({
        ...prev,
        checkoutItems: nextItems,
        checkoutItem: nextItems[0] || null,
      }));
    },
    setCheckoutItem: (item) => {
      setState((prev) => ({
        ...prev,
        checkoutItem: item,
        checkoutItems: item ? [item] : [],
      }));
    },
    addAddress: (address) => {
      const nextAddress = {
        ...address,
        id: address.id || `addr-${Date.now()}`,
        isDefault: normalizeList(state.addresses).length === 0 ? true : Boolean(address.isDefault),
      };

      setState((prev) => ({
        ...prev,
        addresses: normalizeList(prev.addresses).map((item) => ({
          ...item,
          isDefault: nextAddress.isDefault ? false : item.isDefault,
        })).concat(nextAddress),
      }));
      return nextAddress;
    },
    setDefaultAddress: (addressId) => {
      setState((prev) => ({
        ...prev,
        addresses: normalizeList(prev.addresses).map((item) => ({
          ...item,
          isDefault: item.id === addressId,
        })),
      }));
    },
    setDefaultPaymentMethod: (methodId) => {
      setState((prev) => ({
        ...prev,
        paymentMethods: normalizeList(prev.paymentMethods).map((method) => ({
          ...method,
          isDefault: method.id === methodId,
        })),
      }));
    },
    placeOrder: ({ addressId, paymentMethodId, checkoutItem, checkoutItems }) => {
      const selectedAddress = normalizeList(state.addresses).find((item) => item.id === addressId) || null;
      const selectedPayment =
        normalizeList(state.paymentMethods).find((item) => item.id === paymentMethodId) || null;
      const activeItems = normalizeList(checkoutItems).length
        ? normalizeList(checkoutItems)
        : normalizeList(state.checkoutItems).length
          ? normalizeList(state.checkoutItems)
          : checkoutItem || state.checkoutItem
            ? [checkoutItem || state.checkoutItem]
            : [];
      const order = {
        id: `order-${Date.now()}`,
        item: activeItems[0] || null,
        items: activeItems,
        address: selectedAddress,
        paymentMethod: selectedPayment,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        orders: [order, ...normalizeList(prev.orders)],
        cartItems: normalizeList(prev.cartItems).filter(
          (cartItem) => !activeItems.some((item) => item.id === cartItem.id),
        ),
        checkoutItem: null,
        checkoutItems: [],
      }));

      return order;
    },
  }), [state]);

  return (
    <BuyerAccountContext.Provider value={value}>
      {children}
    </BuyerAccountContext.Provider>
  );
}

export function useBuyerAccount() {
  const context = useContext(BuyerAccountContext);

  if (!context) {
    throw new Error("useBuyerAccount must be used within a BuyerAccountProvider");
  }

  return context;
}
