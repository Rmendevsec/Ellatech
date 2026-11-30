import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const etb = (n) => Number(n).toLocaleString("en-US") + " ETB";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const { cart, addToCart, updateQty, removeFromCart, total, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/products")
      .then(res => setProducts(res.data.products))
      .catch(err => console.error("Failed to load", err))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = (p) => {
    const err = addToCart(p);
    if (err) { setToast(err); } else { setToast(`${p.name} added to cart`); }
    setTimeout(() => setToast(""), 2200);
  };

  const handleCheckout = () => {
    if (!user) { navigate("/auth"); return; }
    if (user.role !== "CUSTOMER") { setToast("Only customers can checkout. Please create a customer account."); setTimeout(() => setToast(""), 3000); return; }
    if (cart.length === 0) return;
    setCartOpen(false);
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/shop")}>
            <div className="w-10 h-10 bg-[#FC5207] text-white rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-orange-500/30">M</div>
            <span className="text-xl font-bold tracking-tight text-gray-900">Merkato</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="hidden md:block text-sm text-gray-600">Hi, <b>{user.role}</b></span>
                {user.role === "MERCHANT" && <button onClick={() => navigate("/merchant")} className="text-gray-600 hover:text-[#FC5207] font-medium">Dashboard</button>}
                {user.role === "DRIVER" && <button onClick={() => navigate("/driver")} className="text-gray-600 hover:text-[#FC5207] font-medium">Dashboard</button>}
                {user.role === "CUSTOMER" && <button onClick={() => navigate("/my-orders")} className="text-gray-600 hover:text-[#FC5207] font-medium">My Orders</button>}
              </>
            ) : (
              <button onClick={() => navigate("/auth")} className="text-gray-600 hover:text-[#FC5207] font-medium">Login</button>
            )}
            <button onClick={() => setCartOpen(true)} className="relative p-2 text-gray-700 hover:text-[#FC5207] transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 4h2.5l2 10h10L19 7H6M9 19h.01M17 19h.01"/></svg>
              {count > 0 && <span className="absolute -top-1 -right-1 bg-[#FC5207] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="bg-gradient-to-b from-orange-50 to-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight mb-6">
            Shop anything from<br />
            <span className="bg-[#FC5207] text-white px-6 py-2 rounded-full inline-block -rotate-2 mt-3">Merkato</span> at your home
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Find everything you need from Merkato in one place. Order easily and get your items delivered safely.
          </p>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Trending Products</h2>
        {loading ? (
          <div className="text-center py-20"><div className="w-12 h-12 border-4 border-[#FC5207] border-t-transparent rounded-full animate-spin mx-auto"></div></div>
        ) : products.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-gray-100 text-center">
            <p className="text-gray-500 text-lg">No products available yet.</p>
            <p className="text-gray-400 text-sm mt-2">Merchants can add products from their dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                <div className="h-48 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl mb-4 overflow-hidden flex items-center justify-center">
                  {p.imageUrl ? (
                    <img src={`http://localhost:5000${p.imageUrl}`} alt={p.name} className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <span className="text-gray-300 font-bold text-6xl">{p.name.charAt(0)}</span>
                  )}
                </div>
                <span className="text-xs text-[#FC5207] font-bold uppercase tracking-wide">{p.category || "General"}</span>
                <h3 className="font-bold text-gray-900 mt-1 mb-3 text-lg line-clamp-2">{p.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">{etb(p.price)}</span>
                  <button onClick={() => handleAdd(p)} className="w-11 h-11 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-[#FC5207] transition-all hover:scale-110">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-[100] animate-fadeIn">
          {toast}
        </div>
      )}

      {/* CART DRAWER */}
      <div className={`fixed inset-0 bg-black/50 z-[60] transition-opacity ${cartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setCartOpen(false)} />
      <aside className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transition-transform duration-300 flex flex-col ${cartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="text-xl font-bold">Your Cart ({count})</h3>
          <button onClick={() => setCartOpen(false)} className="text-gray-500 hover:text-black text-2xl">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center mt-20">
              <div className="text-6xl mb-4">🛒</div>
              <p className="text-gray-500">Your cart is empty.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4 border-b pb-4">
                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {item.imageUrl ? <img src={`http://localhost:5000${item.imageUrl}`} className="w-full h-full object-cover" /> : <span className="text-2xl">{item.name.charAt(0)}</span>}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm line-clamp-1">{item.name}</h4>
                  <p className="text-[#FC5207] font-bold text-sm">{etb(item.price)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-gray-100">-</button>
                    <span className="font-bold text-sm w-6 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-gray-100">+</button>
                    <button onClick={() => removeFromCart(item.id)} className="ml-auto text-red-500 text-xs hover:underline">Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <div className="p-6 border-t bg-gray-50">
            <div className="flex justify-between mb-4 text-lg font-bold">
              <span>Total</span><span className="text-[#FC5207]">{etb(total)}</span>
            </div>
            <button onClick={handleCheckout} className="w-full bg-[#FC5207] text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-colors">
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}