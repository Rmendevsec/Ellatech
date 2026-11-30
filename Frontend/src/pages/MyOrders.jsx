import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-blue-100 text-blue-800",
  PICKED_UP: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/orders/my-orders")
      .then(res => setOrders(res.data.orders))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#FC5207] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Orders</h1>
          <button onClick={() => navigate("/shop")} className="text-[#FC5207] font-bold">← Back to shop</button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-gray-100 text-center">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-gray-500 text-lg mb-4">You haven't placed any orders yet.</p>
            <Link to="/shop" className="bg-[#FC5207] text-white px-8 py-3 rounded-xl font-bold inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">Order #{o.id.slice(0, 8).toUpperCase()}</h3>
                    <p className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-800"}`}>
                    {o.status.replace("_", " ")}
                  </span>
                </div>
                <div className="border-t pt-4 space-y-2">
                  {o.items?.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.quantity} × {item.product?.name}</span>
                      <span>{etb(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-4 pt-4 flex justify-between items-center">
                  <span className="text-gray-600">Deliver to: <b className="text-gray-900">{o.deliveryAddress}</b></span>
                  <span className="text-xl font-bold text-[#FC5207]">{etb(o.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}