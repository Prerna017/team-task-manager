import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineViewGrid, HiOutlineFolder, HiOutlineLogout,
  HiOutlineMenu, HiOutlineX, HiOutlineChartBar
} from 'react-icons/hi';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const navLinks = [
    { to: '/dashboard', icon: <HiOutlineChartBar size={18} />, label: 'Dashboard' },
    { to: '/projects', icon: <HiOutlineFolder size={18} />, label: 'Projects' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Mobile toggle */}
      <button className="mobile-toggle" onClick={() => setOpen(!open)}>
        {open ? <HiOutlineX size={18} /> : <HiOutlineMenu size={18} />}
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="p-6 border-b" style={{ borderColor: 'var(--glass-border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-lg"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
              T
            </div>
            <div>
              <span className="font-bold text-white text-lg tracking-tight">Team</span>
              <span className="gradient-text font-bold text-lg tracking-tight">Tasks</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-2"
            style={{ color: 'rgba(255,255,255,0.25)' }}>
            Navigation
          </p>
          {navLinks.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {icon}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
          {isAdmin && (
            <div className="mb-3 px-3 py-1.5 rounded-lg text-center text-xs font-semibold"
              style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.2)' }}>
              👑 Admin
            </div>
          )}
          <div
            className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
            style={{ background: 'var(--glass)' }}
            onClick={handleLogout}
            title="Click to logout"
          >
            <div className="avatar">{initials}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs capitalize" style={{ color: 'rgba(255,255,255,0.4)' }}>{user?.role}</p>
            </div>
            <HiOutlineLogout size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-h-screen" style={{ marginLeft: '260px' }}>
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          style={{ zIndex: 99 }}
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}
