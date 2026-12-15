import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { User } from '../api';
import AppLayout from '../components/AppLayout';
import LoginPage from '../features/auth/LoginPage';
import DashboardPage from '../features/dashboard/DashboardPage';
import ProductsPage from '../features/products/ProductsPage';
import CreateOrderPage from '../features/orders/CreateOrderPage';
import OrdersPage from '../features/orders/OrdersPage';

type AuthState = { token: string; user: User } | null;

export default function App() {
  const saved = localStorage.getItem('inventory_auth');
  const [auth, setAuth] = useState<AuthState>(saved ? JSON.parse(saved) : null);

  const login = (next: AuthState) => {
    if (!next) return;
    localStorage.setItem('inventory_auth', JSON.stringify(next));
    localStorage.setItem('inventory_token', next.token);
    setAuth(next);
  };
  const logout = () => {
    localStorage.removeItem('inventory_auth');
    localStorage.removeItem('inventory_token');
    setAuth(null);
  };

  if (!auth) {
    return (
      <BrowserRouter>
        <LoginPage onLogin={login} />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <AppLayout user={auth.user} onLogout={logout}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage isAdmin={auth.user.role === 'ADMIN'} />} />
          <Route path="/orders" element={<OrdersPage isAdmin={auth.user.role === 'ADMIN'} />} />
          <Route path="/create-order" element={<CreateOrderPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
