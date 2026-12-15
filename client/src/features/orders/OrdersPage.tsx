import { useEffect, useState } from 'react';
import { api, type Order } from '../../api';

export default function OrdersPage({ isAdmin }: { isAdmin: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const load = () => api.get('/orders').then(({ data }) => setOrders(data));
  useEffect(() => { load(); }, []);
  const action = async (id: string, type: 'confirm' | 'cancel') => {
    try { await api.post(`/orders/${id}/${type}`); load(); } catch (err: any) { alert(err.response?.data?.error || 'Action failed'); }
  };
  return (
    <section><h1>Orders</h1>
      <div className="order-list">{orders.map((order) => (
        <div className="card order-card" key={order.id}>
          <div className="order-head"><strong>Order #{order.id}</strong><span className={`status ${order.status.toLowerCase()}`}>{order.status}</span></div>
          <p>By {order.createdBy?.name || 'Unknown'} · {new Date(order.createdAt).toLocaleString()}</p>
          <ul>{order.items.map((item) => <li key={item.id}>{item.product?.name || `Product ${item.product?.id}`} × {item.quantity}</li>)}</ul>
          <div className="order-footer">
            <b>${Number(order.totalAmount).toFixed(2)}</b>
            <div>
              {isAdmin && order.status === 'PENDING' && <button className="small" onClick={() => action(order.id, 'confirm')}>Confirm</button>}
              <button className="danger small" onClick={() => action(order.id, 'cancel')} disabled={order.status === 'CANCELLED'}>Cancel</button>
            </div>
          </div>
        </div>
      ))}</div>
    </section>
  );
}
