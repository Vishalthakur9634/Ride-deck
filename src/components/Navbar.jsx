import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, ChevronDown, Globe, HelpCircle, Bell, Zap, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
    setShowUserMenu(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled ? 'bg-[#F0E9B6]/70 backdrop-blur-2xl shadow-[0_8px_30px_rgba(31,111,95,0.05)] py-3 border-b border-[#1F6F5F]/10' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        {/* Left Side: Logo & Main Links */}
        <div className="flex items-center gap-10">
          <Link to="/" className="text-3xl font-black text-[#1F6F5F] tracking-tighter hover:scale-105 transition-transform flex items-center gap-2">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${scrolled ? 'bg-[#3B3B3B] text-[#F0E9B6]' : 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg shadow-[#1F6F5F]/30'}`}>
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span>Ride<span className="text-[#6FCF97]">Deck</span></span>
          </Link>

          <div className="hidden lg:flex items-center gap-2">
            {[
              { label: 'Ride', path: '/rider-dashboard', role: 'rider' },
              {
                label: 'Drive',
                path: '/driver-dashboard',
                role: 'driver',
                special: true
              },
              { label: 'Activity', path: '/history' },
              { label: 'Wallet', path: '/wallet' },
            ].map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className={`text-sm font-black px-5 py-2.5 rounded-2xl transition-all ${link.special
                  ? 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg shadow-[#1F6F5F]/20 hover:bg-[#164f43] hover:scale-105'
                  : location.pathname === link.path
                    ? 'bg-[#3B3B3B] text-[#F0E9B6]'
                    : 'text-[#3B3B3B]/50 hover:text-[#1F6F5F] hover:bg-[#1F6F5F]/5'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Side: User Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3">
            <button className="p-3 bg-[#1F6F5F]/5 hover:bg-[#1F6F5F]/10 rounded-2xl transition-all relative group">
              <Bell className="w-5 h-5 text-[#1F6F5F]/60" />
              <div className="absolute top-3 right-3 w-2 h-2 bg-[#6FCF97] rounded-full border-2 border-[#F0E9B6]" />
            </button>

            <button
              onClick={() => navigate('/help')}
              className="flex items-center gap-2 text-sm font-black text-[#1F6F5F]/60 bg-[#1F6F5F]/5 hover:bg-[#1F6F5F]/10 px-5 py-3 rounded-2xl transition-all"
            >
              <HelpCircle className="h-4 w-4" /> Support
            </button>
          </div>

          <div className="h-8 w-px bg-[#1F6F5F]/10 hidden md:block mx-2" />

          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 bg-[#3B3B3B] hover:bg-[#1F6F5F] px-4 py-2 rounded-[20px] transition-all shadow-xl shadow-[#3B3B3B]/10 group"
              >
                <div className="w-8 h-8 bg-[#1F6F5F] rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                  <span className="text-[#F0E9B6] font-black text-sm">{user?.name?.[0] || 'U'}</span>
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[10px] font-black text-[#6FCF97] uppercase tracking-widest leading-none mb-1">Active</p>
                  <p className="text-xs font-bold text-[#F0E9B6] tracking-tight">{user?.name?.split(' ')?.[0] || 'User'}</p>
                </div>
                <ChevronDown className={`h-4 w-4 text-[#F0E9B6]/40 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute right-0 mt-4 w-64 bg-[#F0E9B6]/95 backdrop-blur-2xl rounded-[28px] shadow-[0_20px_50px_rgba(31,111,95,0.1)] border border-[#1F6F5F]/10 py-4 z-50 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-[#1F6F5F]/5 mb-2">
                      <p className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-[0.2em] mb-1">Account</p>
                      <p className="text-lg font-black text-[#1F6F5F] tracking-tight">{user?.name || 'User'}</p>
                      <p className="text-xs text-[#3B3B3B]/40 font-bold">+91 {user?.phone || ''}</p>
                    </div>

                    {[
                      { icon: User, label: 'My Profile', path: '/profile' },
                      { icon: Star, label: 'Your Rating: 5.0', path: '#', color: 'text-[#FFC043]' },
                      { icon: LogOut, label: 'Sign Out', action: handleLogout, color: 'text-rose-500' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        onClick={item.action || (() => { navigate(item.path); setShowUserMenu(false); })}
                        className={`w-full flex items-center gap-4 px-6 py-4 text-sm font-black transition-all hover:bg-[#1F6F5F]/5 ${item.color || 'text-[#3B3B3B]'}`}
                      >
                        <item.icon className="h-5 w-5" /> {item.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/signup" className="text-sm font-black text-[#3B3B3B] hover:bg-[#1F6F5F]/5 px-6 py-3 rounded-2xl transition-all">
                Sign up
              </Link>
              <Link to="/login" className="bg-[#3B3B3B] text-[#F0E9B6] px-8 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-[#3B3B3B]/10 hover:scale-[1.02] active:scale-95 transition-all">
                Login
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-3 bg-[#1F6F5F]/5 hover:bg-[#1F6F5F]/10 rounded-2xl transition-all ml-2"
          >
            {isOpen ? <X className="h-6 w-6 text-[#3B3B3B]" /> : <Menu className="h-6 w-6 text-[#3B3B3B]" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </nav>
  );
};

export default Navbar;
