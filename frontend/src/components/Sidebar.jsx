import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',   icon: '' },
  { to: '/employees',   label: 'Employees',   icon: '' },
  { to: '/departments', label: 'Departments', icon: '' },
  { to: '/salary',      label: 'Salary',      icon: '' },
  { to: '/reports',     label: 'Reports',     icon: '' },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const { addToast }     = useToast();
  const navigate         = useNavigate();

  const handleLogout = async () => {
    await logout();
    addToast('Logged out successfully', 'info');
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-gradient-to-b from-primary-900 via-primary-800 to-navy flex flex-col z-40 shadow-2xl">
      {/* Logo */}
      <div className="px-6 py-7 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl font-bold text-white">
            SP
          </div>
          <div>
            <div className="text-white font-bold text-lg leading-tight">SmartPark</div>
            <div className="text-primary-200 text-sm">Rwanda · EPMS</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <p className="text-primary-400 text-xs font-semibold uppercase tracking-widest px-3 mb-4">Main Menu</p>
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3.5 rounded-xl mb-2 text-base font-medium transition-all duration-200 group
              ${isActive
                ? 'bg-white/20 text-white shadow-lg'
                : 'text-primary-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="text-xl">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-10 h-10 bg-primary-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-white text-sm font-semibold">{user?.username}</div>
            <div className="text-primary-300 text-xs">Administrator</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-base font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-200"
        >
          <span></span> Logout
        </button>
      </div>
    </aside>
  );
}
