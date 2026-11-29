// src/pages/Merchant.jsx
import React, { useState, useEffect } from "react";
import api from "../api/axios";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

export default function Merchant() {
  const [tab, setTab] = useState("orders"); // orders | products
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  // Fetch Merchant Orders (Backend needs to return all orders for this merchant)
  const fetchOrders = async () => {
    try {
      // In a real app, you'd have a specific endpoint like GET /merchant/orders
      // For now, we will fetch all and filter client-side (for demo)
      const res = await api.get("/orders/available");
      setOrders(res.data.orders); 
    } catch (err) { console.error(err); }
  };

  // Fetch Merchant Products
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.products);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    Promise.all([fetchOrders(), fetchProducts()]).finally(() => setLoading(false));
  }, []);

  // Accept Order
  const acceptOrder = async (id) => {
    try { await api.patch(`/orders/${id}/accept`); setMsg("Order Accepted!"); fetchOrders(); } 
    catch (err) { setMsg(err.response?.data?.message || "Error"); }
  };

  // Mark as Ready (Handover)
  const markReady = async (id) => {
    try { await api.patch(`/orders/${id}/status`, { status: "PICKED_UP" }); setMsg("Order marked as handed over!"); fetchOrders(); } 
    catch (err) { setMsg(err.response?.data?.message || "Error"); }
  };

  // Add New Product
  const [newProd, setNewProd] = useState({ name: "", price: "", stock: "", category: "Electronics" });
  const addProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post("/products", newProd);
      setMsg("Product added!");
      setNewProd({ name: "", price: "", stock: "", category: "Electronics" });
      fetchProducts();
    } catch (err) { setMsg(err.response?.data?.message || "Error"); }
  };

  if (loading) return <div className="p-10 text-center">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Merchant Dashboard</h1>
        
        {msg && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">{msg}</div>}

        {/* Tabs */}
        <div className="flex gap-4 border-b mb-6">
          <button onClick={() => setTab("orders")} className={`pb-2 font-bold ${tab === "orders" ? "text-[#FC5207] border-b-2 border-[#FC5207]" : "text-gray-500"}`}>Orders</button>
          <button onClick={() => setTab("products")} className={`pb-2 font-bold ${tab === "products" ? "text-[#FC5207] border-b-2 border-[#FC5207]" : "text-gray-500"}`}>My Products</button>
        </div>

        {/* ORDERS VIEW */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? <p className="text-gray-500">No incoming orders yet.</p> : null}
            {orders.map(o => (
              <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-center">
                <div>
                  <h3 className="font-bold">Order #{o.id.slice(0,8)}</h3>
                  <p className="text-sm text-gray-500">To: {o.deliveryAddress}</p>
                  <p className="font-bold text-[#FC5207] mt-1">{etb(o.totalAmount)}</p>
                </div>
                <div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${o.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                    {o.status}
                  </span>
                </div>
                <div className="flex gap-2">
                  {o.status === "PENDING" && <button onClick={() => acceptOrder(o.id)} className="bg-[#FC5207] text-white px-4 py-2 rounded-lg text-sm font-bold">Accept</button>}
                  {o.status === "ACCEPTED" && <button onClick={() => markReady(o.id)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Hand to Driver</button>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PRODUCTS VIEW */}
        {tab === "products" && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Add Product Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border h-fit">
              <h2 className="text-xl font-bold mb-4">Add Product</h2>
              <form onSubmit={addProduct} className="space-y-4">
                <input required placeholder="Product Name" value={newProd.name} onChange={e => setNewProd({...newProd, name: e.target.value})} className="w-full p-3 border rounded-lg" />
                <input required type="number" placeholder="Price (ETB)" value={newProd.price} onChange={e => setNewProd({...newProd, price: e.target.value})} className="w-full p-3 border rounded-lg" />
                <input required type="number" placeholder="Stock Qty" value={newProd.stock} onChange={e => setNewProd({...newProd, stock: e.target.value})} className="w-full p-3 border rounded-lg" />
                <button type="submit" className="w-full bg-[#FC5207] text-white py-3 rounded-lg font-bold">Add Product</button>
              </form>
            </div>

            {/* Product List */}
            <div className="md:col-span-2 space-y-3">
              {products.map(p => (
                <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-center">
                  <div>
                    <h3 className="font-bold">{p.name}</h3>
                    <p className="text-sm text-gray-500">Stock: {p.stock}</p>
                  </div>
                  <p className="font-bold text-[#FC5207]">{etb(p.price)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}