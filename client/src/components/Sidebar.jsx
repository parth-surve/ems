import React, { useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CheckSquare, Clock, Calendar, Trophy, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';

const Sidebar = () => {
  const { isManager, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    if (menuRef.current) {
      gsap.fromTo(
        menuRef.current.children,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Attendance', path: '/attendance', icon: Clock },
    { name: 'Leaves', path: '/leaves', icon: Calendar },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ];

  if (isAdmin || isManager) {
    navItems.splice(2, 0, { name: 'My Team', path: '/employees', icon: Users });
  }

  return (
    <aside className="sidebar">
      <div className="p-6">
        <h1 className="text-2xl font-black tracking-tight gradient-text">EMS.Pro</h1>
        <p className="text-xs text-[var(--text-muted)] mt-1 font-medium uppercase tracking-widest">
          Workforce System
        </p>
      </div>

      <nav className="flex-1 mt-6 flex flex-col gap-2" ref={menuRef}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active shadow-lg' : ''}`}
          >
            <item.icon className="w-5 h-5 opacity-80" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border-color)]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 opacity-80" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
