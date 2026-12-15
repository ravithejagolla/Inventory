import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../api';

export default function AppLayout({ user, onLogout, children }: {
  user: User;
  onLogout: () => void;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside>
        <h2>Inventory</h2>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/products">Products</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/create-order">Create Order</Link>
        </nav>
        <button className="logout" onClick={onLogout}>Sign out</button>
      </aside>
      <main>
        <header>
          <div>Welcome, {user.name}</div>
          <span className="role">{user.role}</span>
        </header>
        {children}
      </main>
    </div>
  );
}
