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
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled ? 'bg-white/70 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] py-3 border-b border-zinc-100' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        {/* Left Side: Logo & Main Links */}
        <div className="flex items-center gap-10">
          <Link to="/" className="text-3xl font-black text-black tracking-tighter hover:scale-105 transition-transform flex items-center gap-2">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${scrolled ? 'bg-black text-white' : 'bg-[#75C058] text-white shadow-lg shadow-[#75C058]/30'}`}>
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span>Ride<span className="text-[#75C058]">Deck</span></span>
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
                  ? 'bg-[#75C058] text-white shadow-lg shadow-[#75C058]/20 hover:bg-[#63A348] hover:scale-105'
                  : location.pathname === link.path
                    ? 'bg-black text-white'
                    : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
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
            <button className="p-3 bg-zinc-100 hover:bg-zinc-200 rounded-2xl transition-all relative group">
              <Bell className="w-5 h-5 text-zinc-600" />
              <div className="absolute top-3 right-3 w-2 h-2 bg-[#75C058] rounded-full border-2 border-white" />
            </button>

            <button
              onClick={() => navigate('/help')}
              className="flex items-center gap-2 text-sm font-black text-zinc-600 bg-zinc-100 hover:bg-zinc-200 px-5 py-3 rounded-2xl transition-all"
            >
              <HelpCircle className="h-4 w-4" /> Support
            </button>
          </div>

          <div className="h-8 w-px bg-zinc-200 hidden md:block mx-2" />

          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 bg-zinc-900 hover:bg-black px-4 py-2 rounded-[20px] transition-all shadow-xl shadow-black/10 group"
              >
                <div className="w-8 h-8 bg-[#75C058] rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                  <span className="text-white font-black text-sm">{user.name[0]}</span>
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[10px] font-black text-[#75C058] uppercase tracking-widest leading-none mb-1">Active</p>
                  <p className="text-xs font-bold text-white tracking-tight">{user.name.split(' ')[0]}</p>
                </div>
                <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute right-0 mt-4 w-64 bg-white/95 backdrop-blur-2xl rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-white py-4 z-50 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-zinc-50 mb-2">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-1">Account</p>
                      <p className="text-lg font-black text-black tracking-tight">{user.name}</p>
                      <p className="text-xs text-zinc-400 font-bold">+91 {user.phone}</p>
                    </div>

                    {[
                      { icon: User, label: 'My Profile', path: '/profile' },
                      { icon: Star, label: 'Your Rating: 5.0', path: '#', color: 'text-[#FFC043]' },
                      { icon: LogOut, label: 'Sign Out', action: handleLogout, color: 'text-rose-500' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        onClick={item.action || (() => { navigate(item.path); setShowUserMenu(false); })}
                        className={`w-full flex items-center gap-4 px-6 py-4 text-sm font-black transition-all hover:bg-zinc-50 ${item.color || 'text-zinc-700'}`}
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
              <Link to="/onboarding/auth" className="text-sm font-black text-black hover:bg-zinc-100 px-6 py-3 rounded-2xl transition-all">
                Sign up
              </Link>
              <Link to="/onboarding/auth" className="bg-black text-white px-8 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-black/10 hover:scale-[1.02] active:scale-95 transition-all">
                Login
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-3 bg-zinc-100 hover:bg-zinc-200 rounded-2xl transition-all ml-2"
          >
            {isOpen ? <X className="h-6 w-6 text-black" /> : <Menu className="h-6 w-6 text-black" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </nav>
  );
};

export default Navbar;

