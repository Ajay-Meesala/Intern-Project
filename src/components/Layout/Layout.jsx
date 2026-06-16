import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Truck, Users, CalendarPlus, Settings, Moon, Sun } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Dispatch', path: '/dispatch', icon: Users },
  { name: 'Fleet', path: '/fleet', icon: Truck },
  { name: 'Booking', path: '/booking', icon: CalendarPlus },
];

export const Layout = () => {
  const location = useLocation();
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [isLightMode]);

  return (
    <div className="flex h-screen bg-dark-900 text-slate-100 font-sans selection:bg-brand-500 selection:text-white transition-colors duration-300">
      <aside className="w-64 bg-dark-800 border-r border-dark-700 flex flex-col transition-colors duration-300">
        <div className="p-6 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">LogisTrak<span className="text-brand-500">AI</span></span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ease-in-out ${
                  isActive 
                    ? 'bg-brand-500/10 text-brand-500 border border-brand-500/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-dark-700/50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-brand-500' : ''}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 mt-auto space-y-2">
          <button 
            onClick={() => setIsLightMode(!isLightMode)}
            className="flex items-center space-x-3 text-slate-400 hover:text-slate-200 px-4 py-3 w-full transition-colors rounded-xl hover:bg-dark-700/50"
          >
            {isLightMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            <span className="font-medium">{isLightMode ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
          <button className="flex items-center space-x-3 text-slate-400 hover:text-slate-200 px-4 py-3 w-full transition-colors rounded-xl hover:bg-dark-700/50">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-dark-900 transition-colors duration-300">
        <div className="p-8 max-w-7xl mx-auto min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
