import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address.trim() || address.trim().length < 5) return setError("Please enter a valid delivery address.");
    if (cart.length === 0) return setError("Your cart is empty.");

    setLoading(true);
    setError("");

    try {
      const payload = {
        merchantProfileId: cart[0].merchantProfileId,
        deliveryAddress: address.trim(),
        items: cart.map(item => ({ productId: item.id, quantity: item.qty })),
      };

      const res = await api.post("/orders", payload);
      clearCart();
      navigate("/my-orders", { state: { orderId: res.data.order.id } });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="text-6xl mb-4">🛒</div>
        <p className="text-xl text-gray-600 mb-6">Your cart is empty</p>
        <button onClick={() => navigate("/shop")} className="bg-[#FC5207] text-white px-8 py-3 rounded-xl font-bold">Go Shopping</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate("/shop")} className="text-gray-600 hover:text-[#FC5207] mb-6 flex items-center gap-2">
          ← Back to shop
        </button>

        <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-5 gap-6">
          {/* Left: Delivery details */}
          <div className="md:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold mb-4">Delivery Address</h2>
              <label className="block text-sm font-medium text-gray-700 mb-2">Where should we deliver?</label>
              <textarea
                required
                rows="3"
                className="w-full border border-gray-300 rounded-xl p-4 focus:border-[#FC5207] focus:ring-2 focus:ring-orange-100 outline-none transition-all"
                placeholder="e.g., Bole, near Edna Mall, Addis Ababa"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-2">Please include neighborhood, landmarks, and any delivery notes.</p>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.qty} × {item.name}</span>
                    <span className="font-medium">{etb(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 mb-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#FC5207]">{etb(total)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Cash on Delivery</p>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-[#FC5207] text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-colors disabled:opacity-50"
              >
                {loading ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}