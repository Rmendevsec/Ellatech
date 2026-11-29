// src/pages/Driver.jsx
import React, { useState, useEffect } from "react";
import api from "../api/axios";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

export default function Driver() {
  const [isOnline, setIsOnline] = useState(false);
  const [orders, setOrders] = useState([]);
  const [myJob, setMyJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/available");
      setOrders(res.data.orders);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchOrders();
    setLoading(false);
    // Poll for new orders every 10 seconds if online
    let interval;
    if (isOnline) {
      interval = setInterval(fetchOrders, 10000);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const acceptJob = async (id) => {
    try {
      await api.patch(`/orders/${id}/accept`);
      alert("Job Accepted! Navigate to the merchant.");
      fetchOrders(); // Refresh to show it's gone from available
    } catch (err) { alert(err.response?.data?.message || "Error"); }
  };

  const markDelivered = async (id) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: "DELIVERED" });
      alert("Order Delivered! Wallet updated.");
      setMyJob(null);
      fetchOrders();
    } catch (err) { alert(err.response?.data?.message || "Error"); }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Online Toggle */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Driver Dashboard</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600">{isOnline ? "Online" : "Offline"}</span>
            <button 
              onClick={() => setIsOnline(!isOnline)}
              className={`w-14 h-8 rounded-full transition-colors relative ${isOnline ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <span className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform ${isOnline ? 'left-7' : 'left-1'}`}></span>
            </button>
          </div>
        </div>

        {!isOnline ? (
          <div className="bg-white p-10 rounded-xl shadow-sm border text-center text-gray-500">
            You are currently Offline. Turn the switch on to see orders.
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-700">Available Orders Nearby</h2>
            {orders.length === 0 ? <p className="text-gray-500">No pending orders right now. Keep checking!</p> : null}
            
            {orders.map(o => (
              <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm border">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg">Delivery Job #{o.id.slice(0,6)}</h3>
                    <p className="text-sm text-gray-500">Pickup: <span className="font-medium text-black">{o.merchantProfile?.storeName || "Merchant Store"}</span></p>
                    <p className="text-sm text-gray-500">Drop-off: <span className="font-medium text-black">{o.deliveryAddress}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Est. Pay</p>
                    <p className="font-bold text-[#FC5207]">{etb(o.deliveryFee || 50)}</p>
                  </div>
                </div>
                <button onClick={() => acceptJob(o.id)} className="mt-4 w-full bg-[#FC5207] text-white py-3 rounded-lg font-bold">Accept Job</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}