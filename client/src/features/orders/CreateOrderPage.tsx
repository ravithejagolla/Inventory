import { FormEvent, useEffect, useState } from 'react';
import { api, type Product } from '../../api';

export default function CreateOrderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lines, setLines] = useState([{ productId: '', quantity: 1 }]);
  const [message, setMessage] = useState('');
  useEffect(() => { api.get('/products', { params: { limit: 100 } }).then(({ data }) => setProducts(data.items)); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      const items = lines.filter((line) => line.productId).map((line) => ({ productId: line.productId, quantity: Number(line.quantity) }));
      await api.post('/orders', { items });
      setMessage('Order created and waiting for confirmation.');
      setLines([{ productId: '', quantity: 1 }]);
    } catch (err: any) { setMessage(err.response?.data?.message || err.response?.data?.error || 'Unable to create order'); }
  };

  return (
    <section><h1>Create order</h1>
      <form className="card order-form" onSubmit={submit}>
        {lines.map((line, index) => (
          <div className="order-line" key={index}>
            <select value={line.productId} onChange={(e) => setLines(lines.map((item, i) => i === index ? { ...item, productId: e.target.value } : item))}>
              <option value="">Select product</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name} — ₹{Number(product.price).toFixed(2)} ({product.stock} available)</option>)}
            </select>
            <input type="number" min="1" value={line.quantity} onChange={(e) => setLines(lines.map((item, i) => i === index ? { ...item, quantity: Number(e.target.value) } : item))} />
            <button type="button" className="danger" onClick={() => setLines(lines.filter((_, i) => i !== index))}>Remove</button>
          </div>
        ))}
        <button type="button" className="secondary" onClick={() => setLines([...lines, { productId: '', quantity: 1 }])}>Add product</button>
        {message && <div className={message.includes('Unable') || message.includes('Insufficient') || message.includes('not found') ? 'error' : 'success'}>{message}</div>}
        <button type="submit">Create order</button>
      </form>
    </section>
  );
}
