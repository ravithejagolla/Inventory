import { FormEvent, useEffect, useState } from 'react';
import { api, type Product } from '../../api';

export default function ProductsPage({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const load = () => api.get('/products', { params: { search, category, limit: 100 } }).then(({ data }) => setItems(data.items));
  useEffect(() => { load(); }, [search, category]);

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data?.error || 'Unable to delete product');
    } finally {
      setDeleting(false);
    }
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
              <td>₹{Number(product.price).toFixed(2)}</td>
              <td className={product.stock <= product.lowStockThreshold ? 'low' : ''}>{product.stock}</td>
              {isAdmin && <td>
                <button className="small" onClick={() => { setEditing(product); setShowForm(true); }}>Edit</button>
                <button className="danger small" onClick={() => setDeleteTarget(product)}>Delete</button>
              </td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {showForm && <ProductForm product={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
      {deleteTarget && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDeleteTarget(null);
        }}>
          <div className="card delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-product-title">
            <div className="delete-icon" aria-hidden="true">!</div>
            <h2 id="delete-product-title">Delete product?</h2>
            <p>Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.</p>
            <div className="actions">
              <button type="button" className="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</button>
              <button type="button" className="danger" onClick={remove} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductForm({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product?.name || '', sku: product?.sku || '', category: product?.category || '',
    description: product?.description || '',
    price: product ? String(product.price) : '',
    stock: product ? String(product.stock) : '',
    lowStockThreshold: product ? String(product.lowStockThreshold) : '10'
  });
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold)
      };
      if (product) await api.put(`/products/${product.id}`, payload);
      else await api.post('/products', payload);
      onSaved();
    } catch (err: any) { alert(err.response?.data?.message || err.response?.data?.error || 'Unable to save product'); }
  };
  const set = (key: string, value: string) => setForm((old) => ({ ...old, [key]: value }));
  return (
    <div className="modal-backdrop"><form className="card modal" onSubmit={submit}>
      <h2>{product ? 'Edit product' : 'Add product'}</h2>
      <label>Product name<input placeholder="e.g. Laptop" value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
      <label>SKU<input placeholder="e.g. LAP-001" value={form.sku} onChange={(e) => set('sku', e.target.value)} required /></label>
      <label>Category<input placeholder="e.g. Electronics" value={form.category} onChange={(e) => set('category', e.target.value)} required /></label>
      <label>Description<textarea placeholder="Optional product details" value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
      <div className="form-grid">
        <label>Price (₹)<input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => set('price', e.target.value)} required /></label>
        <label>Available stock<input type="number" min="0" step="1" placeholder="Enter available quantity" value={form.stock} onChange={(e) => set('stock', e.target.value)} required /></label>
        <label>Low-stock alert at<input type="number" min="0" step="1" placeholder="10" value={form.lowStockThreshold} onChange={(e) => set('lowStockThreshold', e.target.value)} required /></label>
      </div>
      <div className="actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button type="submit">Save</button></div>
    </form></div>
  );
}
