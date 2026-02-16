
import React from 'react';
import { AppView } from '../types';
import { Home, LayoutGrid, User, CreditCard, LogOut, MessageSquare } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  isAuthenticated: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate, onLogout, isAuthenticated }) => {
  if (activeView === AppView.LANDING || activeView === AppView.AUTH) {
    return <div className="min-h-screen bg-white">{children}</div>;
  }

  const navItems = [
    { id: AppView.DASHBOARD, label: 'Home', icon: Home },
    { id: AppView.LEVELS, label: 'Levels', icon: LayoutGrid },
    { id: AppView.PROFILE, label: 'Profile', icon: User },
    { id: AppView.SUBSCRIPTION, label: 'Premium', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col sticky top-0 h-screen">
        <div className="p-6">
          <div className="flex items-center space-x-2 text-indigo-600 font-bold text-2xl">
            <MessageSquare className="w-8 h-8" />
            <span>Sarah</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeView === item.id 
                  ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center h-16 z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center space-y-1 ${
              activeView === item.id ? 'text-indigo-600' : 'text-gray-400'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px]">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <div className="flex items-center space-x-2 text-indigo-600 font-bold text-xl">
            <MessageSquare className="w-6 h-6" />
            <span>Sarah</span>
          </div>
          <button onClick={() => onNavigate(AppView.PROFILE)} className="p-1">
            <User className="w-6 h-6 text-gray-500" />
          </button>
        </header>
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
