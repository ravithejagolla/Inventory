import { useEffect, useState } from 'react';
import { api, type Product } from '../../api';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/dashboard').then(({ data }) => setData(data)).catch(() => setData(null)); }, []);
  if (!data) return <div className="loading">Loading dashboard...</div>;
  const cards = [
    ['Products', data.totalProducts], ['Orders', data.totalOrders],
    ['Pending', data.pendingOrders], ['Completed', data.completedOrders],
    ['Low stock', data.lowStockProducts],
    ['Revenue', `₹${Number(data.totalOrderRevenue).toFixed(2)}`]
  ];
  return (
    <section>
      <h1>Dashboard</h1>
      <div className="stats">{cards.map(([label, value]) => <div className="stat" key={String(label)}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="card"><h3>Low-stock alerts</h3>
        {data.lowStockItems.length === 0 ? <p>No low-stock products.</p> : data.lowStockItems.map((product: Product) => (
          <div className="row" key={product.id}><span>{product.name} ({product.sku})</span><b>{product.stock} left</b></div>
        ))}
      </div>
    </section>
  );
}
