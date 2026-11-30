// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import AuthFlow from "./Components/AuthFlow";
import Homepage from "./Components/Homepage";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import Merchant from "./pages/Merchant";
import Driver from "./pages/Driver";
import NotFoundPage from "./Components/NotFoundPage";

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/home" element={<Homepage />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/merchant" element={<Merchant />} />
          <Route path="/driver" element={<Driver />} />
          <Route path="/auth" element={<AuthFlow />} />
          <Route path="/login" element={<AuthFlow />} />
          <Route path="/register" element={<AuthFlow />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;