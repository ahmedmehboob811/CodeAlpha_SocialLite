import React, { useState } from 'react';
import Layout from './components/Layout';
import Auth from './components/Auth';
import Feed from './components/Feed';
import CreatePost from './components/CreatePost';
import Profile from './components/Profile';
import { User } from './types';

const App: React.FC = () => {
  // Simple state management for the MVP
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'feed' | 'profile' | 'create'>('feed');

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('feed');
  };

  const handleLogout = () => {
    setUser(null);
    setView('feed');
  };

  return (
    <Layout 
      user={user} 
      onNavigate={setView} 
      onLogout={handleLogout}
      currentView={view}
    >
      {!user ? (
        <Auth onLogin={handleLogin} />
      ) : (
        <>
          {view === 'feed' && <Feed user={user} />}
          {view === 'create' && (
            <CreatePost 
              user={user} 
              onPostCreated={() => setView('feed')} 
            />
          )}
          {view === 'profile' && (
            <Profile user={user} onUpdate={setUser} />
          )}
        </>
      )}
    </Layout>
  );
};

export default App;