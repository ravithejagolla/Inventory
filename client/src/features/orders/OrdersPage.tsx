import { useEffect, useState } from 'react';
import { api, type Order } from '../../api';

export default function OrdersPage({ isAdmin }: { isAdmin: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const load = () => api.get('/orders').then(({ data }) => setOrders(data));
  useEffect(() => { load(); }, []);
  const action = async (id: string, type: 'confirm' | 'cancel') => {
    try { await api.post(`/orders/${id}/${type}`); load(); } catch (err: any) { alert(err.response?.data?.message || err.response?.data?.error || 'Action failed'); }
  };
  return (
    <section><div className="section-head"><h1>Orders</h1><span className="order-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
      <div className="order-list">{orders.map((order) => (
        <div className="card order-card" key={order.id}>
          <div className="order-head">
            <div><span className="order-label">Order</span><strong>{order.orderNumber || `ORD-${order.id.slice(-6).toUpperCase()}`}</strong></div>
            <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
          </div>
          <p className="order-meta">Created {new Date(order.createdAt).toLocaleString()}</p>
          <p className="order-customer">By {order.createdBy?.name || 'Unknown'}</p>
          <div className="order-items">{order.items.map((item) => (
            <div className="order-item" key={item.id}><span>{item.product?.name || 'Product'}</span><b>× {item.quantity}</b></div>
          ))}</div>
          <div className="order-footer">
            <b>₹{Number(order.totalAmount).toFixed(2)}</b>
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
