// src/pages/MyOrders.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      // We need this endpoint on the backend: GET /orders/my-orders
      // For now, if it fails, we show empty.
      const res = await api.get("/orders/my-orders"); 
      setOrders(res.data.orders);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const confirmDelivery = async (id) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: "DELIVERED" }); // In real app, customer confirms, not driver
      alert("Delivery Confirmed! Payment released.");
      fetchOrders();
    } catch (err) { alert("Error confirming"); }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Orders</h1>
        
        {orders.length === 0 ? (
          <div className="bg-white p-10 rounded-xl text-center">
            <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
            <Link to="/shop" className="bg-[#FC5207] text-white px-6 py-3 rounded-lg font-bold">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex justify-between items-center border-b pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-lg">Order #{o.id.slice(0,8)}</h3>
                    <p className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    o.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                    o.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {o.status}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-gray-600">Total: <span className="font-bold text-black">{etb(o.totalAmount)}</span></p>
                  {o.status === "PICKED_UP" && <button onClick={() => confirmDelivery(o.id)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Confirm Received</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}