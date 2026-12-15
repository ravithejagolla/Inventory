import { FormEvent, useEffect, useState } from 'react';
import { api, type Product } from '../../api';

export default function ProductsPage({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const load = () => api.get('/products', { params: { search, category, limit: 100 } }).then(({ data }) => setItems(data.items));
  useEffect(() => { load(); }, [search, category]);

  const remove = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <section>
      <div className="section-head"><h1>Products</h1>{isAdmin && <button onClick={() => { setEditing(null); setShowForm(true); }}>Add product</button>}</div>
      <div className="filters">
        <input placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} />
        <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table><thead><tr><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th>{isAdmin && <th>Actions</th>}</tr></thead>
          <tbody>{items.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td><td>{product.sku}</td><td>{product.category}</td>
              <td>${Number(product.price).toFixed(2)}</td>
              <td className={product.stock <= product.lowStockThreshold ? 'low' : ''}>{product.stock}</td>
              {isAdmin && <td>
                <button className="small" onClick={() => { setEditing(product); setShowForm(true); }}>Edit</button>
                <button className="danger small" onClick={() => remove(product.id)}>Delete</button>
              </td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {showForm && <ProductForm product={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </section>
  );
}

function ProductForm({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product?.name || '', sku: product?.sku || '', category: product?.category || '',
    description: product?.description || '', price: product?.price || 0, stock: product?.stock || 0,
    lowStockThreshold: product?.lowStockThreshold || 10
  });
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (product) await api.put(`/products/${product.id}`, form);
      else await api.post('/products', form);
      onSaved();
    } catch (err: any) { alert(err.response?.data?.error || 'Unable to save product'); }
  };
  const set = (key: string, value: string | number) => setForm((old) => ({ ...old, [key]: value }));
  return (
    <div className="modal-backdrop"><form className="card modal" onSubmit={submit}>
      <h2>{product ? 'Edit product' : 'Add product'}</h2>
      <input placeholder="Name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
      <input placeholder="SKU" value={form.sku} onChange={(e) => set('sku', e.target.value)} required />
      <input placeholder="Category" value={form.category} onChange={(e) => set('category', e.target.value)} required />
      <textarea placeholder="Description" value={form.description} onChange={(e) => set('description', e.target.value)} />
      <div className="form-grid">
        <input type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={(e) => set('price', Number(e.target.value))} required />
        <input type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} required />
        <input type="number" min="0" placeholder="Low-stock threshold" value={form.lowStockThreshold} onChange={(e) => set('lowStockThreshold', Number(e.target.value))} required />
      </div>
      <div className="actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button type="submit">Save</button></div>
    </form></div>
  );
}
