import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mk_cart")) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("mk_cart", JSON.stringify(items));
  }, [items]);

  const add = (p) => {
    if (items.length && items[0].merchantProfileId !== p.merchantProfileId) {
      return "Your cart has items from another store. Finish or clear it first.";
    }
    setItems((c) => {
      const found = c.find((i) => i.productId === p.id);
      if (found) {
        return c.map((i) =>
          i.productId === p.id ? { ...i, qty: Math.min(i.qty + 1, 50) } : i
        );
      }
      return [
        ...c,
        {
          productId: p.id,
          merchantProfileId: p.merchantProfileId,
          storeName: p.merchantProfile?.storeName || "Store",
          name: p.name,
          price: p.price,
          image: p.imageUrl,
          qty: 1,
        },
      ];
    });
    return "";
  };

  const setQty = (id, qty) =>
    setItems((c) =>
      c.map((i) => (i.productId === id ? { ...i, qty } : i)).filter((i) => i.qty > 0)
    );

  const clear = () => setItems([]);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ items, add, setQty, clear, count, subtotal }}>
      {children}
    </Ctx.Provider>
  );
}