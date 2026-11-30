import { Link, useParams } from "react-router-dom";
import { api, money } from "../api.js";
import { Badge, Btn, Card, Msg, useLoad } from "../ui.jsx";

export function OrdersList() {
  const { data, err } = useLoad(() => api("/orders/my-orders"), [], 10000);
  return (
    <main className="wrap">
      <h1>My orders</h1>
      <Msg err={err} />
      {data && !data.orders.length && (
        <p className="muted pad">No orders yet. <Link to="/shop">Start shopping</Link></p>
      )}
      <div className="stack">
        {data?.orders?.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="card2 orow">
            <div>
              <b>Order #{o.id.slice(0, 8).toUpperCase()}</b>
              <small className="muted"> · {new Date(o.createdAt).toLocaleString()}</small>
            </div>
            <div>
              <b>{money(o.totalAmount)}</b> <Badge s={o.status} />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const { data: o, err, reload } = useLoad(() => api(`/orders/${id}`), [id], 8000);

  if (err && !o) return <main className="wrap"><Msg err={err} /></main>;
  if (!o) return <main className="wrap"><p className="muted">Loading…</p></main>;

  return (
    <main className="wrap">
      <Link to="/orders" className="muted small">← Back to orders</Link>
      <Card title={`Order #${o.id.slice(0, 8).toUpperCase()}`} right={<Badge s={o.status} />}>
        <div className="line">
          <span>Deliver to</span>
          <b>{o.deliveryAddress}</b>
        </div>
        {o.items?.map((i) => (
          <div className="line" key={i.id}>
            <span>{i.quantity} × {i.product?.name}</span>
            <b>{money(i.price * i.quantity)}</b>
          </div>
        ))}
        <div className="line total">
          <span>Total (Cash on Delivery)</span>
          <b>{money(o.totalAmount)}</b>
        </div>
        <Btn variant="line" onClick={reload}>Refresh status</Btn>
      </Card>
    </main>
  );
}