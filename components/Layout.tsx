import React from 'react';
import { Home, User, LogOut, PlusSquare } from 'lucide-react';
import { User as UserType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: UserType | null;
  onNavigate: (view: 'feed' | 'profile' | 'create') => void;
  onLogout: () => void;
  currentView: string;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onNavigate, onLogout, currentView }) => {
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 
            className="text-xl font-bold text-indigo-600 cursor-pointer" 
            onClick={() => onNavigate('feed')}
          >
            SocialLite
          </h1>
          
          <nav className="flex items-center space-x-6">
            <button 
              onClick={() => onNavigate('feed')}
              className={`p-2 rounded-full transition-colors ${currentView === 'feed' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              aria-label="Home"
            >
              <Home size={24} />
            </button>
            
            <button 
              onClick={() => onNavigate('create')}
              className={`p-2 rounded-full transition-colors ${currentView === 'create' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              aria-label="Create Post"
            >
              <PlusSquare size={24} />
            </button>
            
            <button 
              onClick={() => onNavigate('profile')}
              className={`p-2 rounded-full transition-colors ${currentView === 'profile' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              aria-label="Profile"
            >
              <User size={24} />
            </button>
            
            <button 
              onClick={onLogout}
              className="p-2 rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
              aria-label="Logout"
            >
              <LogOut size={24} />
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4">
        {children}
      </main>
    </div>
  );
};

export default Layout;