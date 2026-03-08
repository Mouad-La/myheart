import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../api';
import { getNavForRole } from '../config/roles';
import './layout.css';

export default function Layout({ children }) {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const navItems = user ? getNavForRole(user.role) : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-root">
      <aside className="sidebar">
        <div className="logo">MyHeart</div>
        <nav>
          {navItems.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          {user && (
            <div className="user-info">
              {user.username} <span className="role-badge">{user.role}</span>
            </div>
          )}
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="content">
        {children}
      </main>
    </div>
  );
}

