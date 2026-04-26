import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart2, Brain, Shield,
  Briefcase, Zap, History, Sun, Moon,
  Calculator, Newspaper, Menu, ChevronLeft, ChevronRight, User, LogOut
} from 'lucide-react';
import { useTheme } from '../common/ThemeProvider';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: BarChart2 },
  { path: '/portfolio', label: 'Portfolio', icon: Briefcase },
  { path: '/calculators', label: 'Calculations', icon: Calculator },
  { path: '/news',      label: 'Market News', icon: Newspaper },
  { path: '/history',   label: 'History Analysis', icon: History },
];

export default function Sidebar({ isCollapsed, onToggle, onOpenAuth, onOpenProfile }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside className={`bg-gradient-to-b from-blue-700 via-blue-600 to-indigo-700 border-r border-blue-800 flex flex-col h-screen transition-all duration-300 ease-in-out relative z-30 ${isCollapsed ? 'w-20' : 'w-64'}`}>
      {/* Manual Toggle Button */}
      <button 
        onClick={onToggle}
        className="absolute -right-4 top-10 w-8 h-8 rounded-full bg-white border border-blue-700 text-blue-700 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all z-40"
      >
        {isCollapsed ? <ChevronRight size={16} strokeWidth={3} /> : <ChevronLeft size={16} strokeWidth={3} />}
      </button>

      {/* Brand Logo & Name */}
      <div className={`p-6 mb-4 flex items-center gap-3 transition-all duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
        <div className="shrink-0 w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white shadow-xl border border-white/20">
          <Zap size={22} fill="currentColor" />
        </div>
        {!isCollapsed && (
          <div className="fade-in">
            <h1 className="text-xl font-black text-white tracking-tight leading-none uppercase">Finova</h1>
            <p className="text-[10px] font-bold text-blue-100/70 tracking-[0.2em] uppercase mt-1">Intelligence Suite</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={isCollapsed ? item.label : ''}
              className={`group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300
                ${isCollapsed ? 'justify-center w-12 mx-auto' : ''}
                ${isActive 
                  ? 'bg-white text-blue-700 border border-white scale-[1.02]' 
                  : 'text-blue-50 hover:bg-white/10 hover:text-white border border-transparent'
                }`}
            >
              <item.icon 
                size={20} 
                className={`shrink-0 transition-colors duration-300 ${isActive ? 'text-blue-700' : 'text-blue-200 group-hover:text-white'}`} 
              />
              {!isCollapsed && <span className="tracking-wide fade-in truncate">{item.label}</span>}
            </NavLink>
          );
        })}
        
        {/* Auth / Profile Options below History Analysis */}
        {user ? (
          <>
            <button
              onClick={onOpenProfile}
              className={`group flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 
                ${isCollapsed ? 'justify-center w-12 mx-auto' : ''}
                ${location.pathname === '/profile'
                  ? 'bg-white text-blue-700 border border-white scale-[1.02]'
                  : 'text-blue-50 hover:bg-white/10 hover:text-white border border-transparent'
                }`}
              title={isCollapsed ? "Profile" : ""}
            >
              <User size={20} className={`shrink-0 transition-colors duration-300 ${location.pathname === '/profile' ? 'text-blue-700' : 'text-blue-200 group-hover:text-white'}`} />
              {!isCollapsed && <span className="tracking-wide fade-in truncate">Profile</span>}
            </button>
            <button
              onClick={logout}
              className={`group flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 text-blue-50 hover:bg-accent-red/20 hover:text-red-200 border border-transparent
                ${isCollapsed ? 'justify-center w-12 mx-auto' : ''}`}
              title={isCollapsed ? "Logout" : ""}
            >
              <LogOut size={20} className="shrink-0 transition-colors duration-300 text-blue-200 group-hover:text-red-200" />
              {!isCollapsed && <span className="tracking-wide fade-in truncate">Logout</span>}
            </button>
          </>
        ) : (
          <button
            onClick={onOpenAuth}
            className={`group flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 text-blue-50 hover:bg-amber-400/20 hover:text-amber-300 border border-transparent
              ${isCollapsed ? 'justify-center w-12 mx-auto' : ''}`}
            title={isCollapsed ? "Sign In" : ""}
          >
            <User size={20} className="shrink-0 transition-colors duration-300 text-blue-200 group-hover:text-amber-300" />
            {!isCollapsed && <span className="tracking-wide fade-in truncate">Sign In</span>}
          </button>
        )}
      </nav>

      <div className={`p-4 border-t border-white/10 flex flex-col gap-2 transition-all duration-300`}>
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className={`flex items-center rounded-xl border border-white/20 bg-white/5 text-xs font-black text-blue-100 hover:text-white hover:bg-white/10 hover:border-white/40 transition-all group mt-2
            ${isCollapsed ? 'w-12 h-12 justify-center mx-auto' : 'w-full h-14 justify-between px-5'}`}
        >
          <div className="flex items-center gap-4">
            {theme === 'dark' ? <Sun size={isCollapsed ? 20 : 18} className="text-amber-300" /> : <Moon size={isCollapsed ? 20 : 18} className="text-white" />}
            {!isCollapsed && <span className="uppercase tracking-widest">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </div>
          {!isCollapsed && (
            <div className="w-8 h-4 bg-white/10 rounded-full p-1 relative flex items-center transition-colors">
              <div className={`w-2.5 h-2.5 rounded-full transition-all ${theme === 'dark' ? 'translate-x-4 bg-white' : 'translate-x-0 bg-blue-300'}`} />
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
