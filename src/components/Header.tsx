import React, { useState, useEffect } from 'react';
import { LogOut, User, ChevronDown, History, Database, Gift, Bell } from 'lucide-react';
import LoginModal from './LoginModal';
import { auth } from '../firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

export default function Header() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsProfileOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <>
      <header className="h-16 bg-[#0A0A0A] flex items-center justify-end px-6 sticky top-0 z-10 border-b border-white/5">
        <div className="flex items-center gap-4">
          {!loading && (
            user ? (
              <div className="flex items-center gap-4">
                
                {/* Default Project Dropdown */}
                <button className="flex items-center gap-2 bg-[#1C1C1E] hover:bg-[#2A2A2D] px-4 py-1.5 rounded-full border border-white/10 text-sm font-medium text-gray-300 transition-colors">
                  Default Project
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>

                {/* History */}
                <button className="flex items-center gap-2 bg-[#1C1C1E] hover:bg-[#2A2A2D] px-4 py-1.5 rounded-full border border-white/10 text-sm font-medium text-gray-300 transition-colors">
                  History
                </button>

                {/* Coins/Credits */}
                <div className="flex items-center gap-2 bg-[#1C1C1E] px-4 py-1.5 rounded-full border border-white/10 text-sm font-medium text-[#FF4D6D]">
                  0
                  <Database className="w-4 h-4" />
                </div>

                {/* Gift & Notifications */}
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-400 hover:text-white transition-colors">
                    <Gift className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-white transition-colors relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF4D6D] rounded-full"></span>
                  </button>
                </div>

                {/* User Profile */}
                <div className="relative">
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 bg-[#1C1C1E] hover:bg-[#2A2A2D] px-2 py-1.5 rounded-full border border-white/10 transition-colors"
                  >
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center">
                        <span className="text-xs font-bold text-white">
                          {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-xl py-1 z-50">
                      <div className="px-4 py-2 border-b border-white/5 mb-1">
                        <p className="text-sm font-medium text-white truncate">
                          {user.displayName || 'User'}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {user.email}
                        </p>
                      </div>
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/5 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <>
                <button 
                  onClick={() => setIsLoginModalOpen(true)}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Login
                </button>
                <button 
                  onClick={() => setIsLoginModalOpen(true)}
                  className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors"
                >
                  Start for Free
                </button>
              </>
            )
          )}
        </div>
      </header>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  );
}
