import { Navigate, Route, Routes } from "react-router-dom";
import AboutPage from "./modules/home/pages/AboutPage";
import ContactPage from "./modules/home/pages/ContactPage";
import SellerPage from "./modules/seller/pages/SellerPage";
import SellerWalletPage from "./modules/seller/pages/SellerWalletPage";
import AdminPage from "./modules/admin/pages/AdminPage";
import AdminOrdersPage from "./modules/admin/pages/AdminOrdersPage";
import BuyerPage from "./modules/buyer/pages/BuyerPage";
import BuyerDashboardPage from "./modules/buyer/pages/BuyerDashboardPage";
import CartPage from "./modules/buyer/pages/CartPage";
import CheckoutPage from "./modules/buyer/pages/CheckoutPage";
import ProductDetailsPage from "./modules/buyer/pages/ProductDetailsPage";
import ProfilePage from "./modules/buyer/pages/ProfilePage";
import SettingsPage from "./modules/buyer/pages/SettingsPage";
import LoginPage from "./modules/auth/pages/LoginPage";
import SignupPage from "./modules/auth/pages/SignupPage";
import SellerProtectedRoute from "./modules/auth/components/SellerProtectedRoute";
import BuyerProtectedRoute from "./modules/auth/components/BuyerProtectedRoute";
import AdminProtectedRoute from "./modules/auth/components/AdminProtectedRoute";
import PublicLayout from "./modules/shared/components/PublicLayout";

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<BuyerPage />} />
        <Route path="/buyer" element={<Navigate to="/" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/products/:listingId" element={<ProductDetailsPage />} />
        <Route element={<BuyerProtectedRoute />}>
          <Route path="/account/dashboard" element={<BuyerDashboardPage />} />
          <Route path="/account/profile" element={<ProfilePage />} />
          <Route path="/account/settings" element={<SettingsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>
        <Route element={<SellerProtectedRoute />}>
          <Route path="/seller" element={<SellerPage />} />
          <Route path="/seller/status" element={<Navigate to="/seller" replace />} />
          <Route path="/seller/wallet" element={<SellerWalletPage />} />
        </Route>
      </Route>
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
