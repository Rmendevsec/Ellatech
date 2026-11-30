import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import AuthFlow from "./Components/AuthFlow";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import Merchant from "./pages/Merchant";
import Driver from "./pages/Driver";

function Protected({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-red-700 mb-2">Access Denied</h2>
          <p className="text-red-600 mb-4">
            This page is only for <strong>{allowedRoles.join(", ")}</strong> users. You are logged in as <strong>{user.role}</strong>.
          </p>
          <a href="/shop" className="bg-[#FC5207] text-white px-6 py-2 rounded-lg font-bold">Go to Shop</a>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/shop" replace />} />
            <Route path="/auth" element={<AuthFlow />} />
            <Route path="/login" element={<AuthFlow />} />
            <Route path="/register" element={<AuthFlow />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/checkout" element={<Protected allowedRoles={["CUSTOMER"]}><Checkout /></Protected>} />
            <Route path="/my-orders" element={<Protected allowedRoles={["CUSTOMER"]}><MyOrders /></Protected>} />
            <Route path="/merchant" element={<Protected allowedRoles={["MERCHANT"]}><Merchant /></Protected>} />
            <Route path="/driver" element={<Protected allowedRoles={["DRIVER"]}><Driver /></Protected>} />
            <Route path="*" element={<Navigate to="/shop" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}