import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, money } from "../api.js";
import { useCart } from "../cart.jsx";
import { Btn, Card, Field, Msg } from "../ui.jsx";

export default function Checkout() {
  const nav = useNavigate();
  const cart = useCart();
  const [address, setAddress] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const place = async () => {
    if (address.trim().length < 5) {
      setErr("Please enter a complete delivery address.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await api("/orders", {
        method: "POST",
        body: {
          merchantProfileId: cart.items[0].merchantProfileId,
          deliveryAddress: address.trim(),
          items: cart.items.map((i) => ({ productId: i.productId, quantity: i.qty })),
        },
      });
      cart.clear();
      nav(`/orders/${res.order.id}`);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  if (!cart.items.length) {
    return (
      <main className="wrap">
        <p className="muted pad">Your cart is empty.</p>
      </main>
    );
  }

  return (
    <main className="wrap two">
      <Card title="Delivery details">
        <Field
          label="Delivery address or landmark"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="e.g. Bole, near Edna Mall, blue gate"
        />
        <p className="muted small">
          The driver will navigate to this address. Include landmarks and any delivery notes.
        </p>
      </Card>

      <Card title="Order summary">
        {cart.items.map((i) => (
          <div className="line" key={i.productId}>
            <span>{i.qty} × {i.name}</span>
            <b>{money(i.qty * i.price)}</b>
          </div>
        ))}
        <div className="line">
          <span>Delivery</span>
          <b>50 ETB</b>
        </div>
        <div className="line total">
          <span>Pay on delivery</span>
          <b>{money(cart.subtotal + 50)}</b>
        </div>
        <Msg err={err} />
        <Btn busy={busy} onClick={place}>Place order (cash on delivery)</Btn>
      </Card>
    </main>
  );
}