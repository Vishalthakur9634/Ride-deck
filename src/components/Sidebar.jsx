import React from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    X, User, MapPin, Truck, Box, Clock, Settings, HelpCircle,
    LogOut, ChevronRight, Star, Shield, Car, ArrowRight, Moon, Sun, Crown, Ticket, Gift, Wallet, Zap
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose, onReferralClick, onCouponsClick }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
        onClose();
    };

    const mainMenuItems = [
        { icon: MapPin, label: 'City Ride', desc: 'Quick local trips', path: '/rider-dashboard', color: '#1F6F5F' },
        { icon: Truck, label: 'Intercity', desc: 'Between cities', path: '/intercity', color: '#3B82F6' },
        { icon: Box, label: 'Courier', desc: 'Send packages', path: '/courier', color: '#6FCF97' },
        { icon: Ticket, label: 'Coupons', desc: 'Save on rides', path: '#', onClick: onCouponsClick, color: '#EC4899' },
    ];

    const personalItems = [
        { icon: Clock, label: 'My Activity', path: '/history' },
        { icon: Wallet, label: 'Wallet', path: '/wallet' },
        { icon: Settings, label: 'Edit Profile', path: '/profile' },
        { icon: Shield, label: 'Safety Hub', path: '/safety' },
        { icon: HelpCircle, label: 'Support', path: '/support' },
    ];

    const ServiceCard = ({ item, index }) => {
        const content = (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className={`p-4 rounded-[20px] border transition-all group relative overflow-hidden ${location.pathname === item.path
                        ? 'bg-[#1F6F5F] text-[#F0E9B6] border-[#1F6F5F] shadow-xl'
                        : 'bg-white/40 border-[#1F6F5F]/10 hover:border-[#1F6F5F]/30 hover:shadow-lg'
                    }`}
            >
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-2xl opacity-20" style={{ background: item.color }} />
                <div className="relative z-10">
                    <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all ${location.pathname === item.path
                                ? 'bg-white/20 text-[#F0E9B6]'
                                : 'text-white shadow-lg'
                            }`}
                        style={{ background: location.pathname === item.path ? 'rgba(255,255,255,0.15)' : item.color }}
                    >
                        <item.icon className="w-5 h-5" />
                    </div>
                    <p className={`font-black text-sm ${location.pathname === item.path ? 'text-[#F0E9B6]' : 'text-[#1F6F5F]'}`}>{item.label}</p>
                    <p className={`text-[10px] font-bold mt-0.5 ${location.pathname === item.path ? 'text-[#F0E9B6]/60' : 'text-[#3B3B3B]/40'}`}>{item.desc}</p>
                </div>
            </motion.div>
        );

        if (item.onClick) {
            return (
                <button onClick={() => { item.onClick(); onClose(); }} className="text-left w-full">
                    {content}
                </button>
            );
        }
        return <Link to={item.path} onClick={onClose}>{content}</Link>;
    };

    const PersonalItem = ({ item }) => (
        <Link
            to={item.path}
            onClick={onClose}
            className={`flex items-center justify-between p-3.5 rounded-2xl transition-all group ${location.pathname === item.path
                    ? 'bg-[#1F6F5F]/10 text-[#1F6F5F]'
                    : 'hover:bg-[#1F6F5F]/5 text-[#3B3B3B]/60'
                }`}
        >
            <div className="flex items-center gap-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${location.pathname === item.path
                        ? 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg shadow-[#1F6F5F]/30'
                        : 'bg-[#1F6F5F]/5 group-hover:bg-[#1F6F5F]/10 group-hover:text-[#1F6F5F]'
                    }`}>
                    <item.icon className="w-4.5 h-4.5" />
                </div>
                <span className="text-sm font-bold">{item.label}</span>
            </div>
            <ChevronRight className={`w-4 h-4 transition-all ${location.pathname === item.path ? 'opacity-100 text-[#1F6F5F]' : 'opacity-0 group-hover:opacity-100 text-[#3B3B3B]/20'
                }`} />
        </Link>
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-[#3B3B3B]/60 backdrop-blur-lg z-[60]"
                    />

                    {/* Sidebar Panel */}
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                        className="fixed top-0 left-0 bottom-0 w-[88%] max-w-sm bg-[#F0E9B6] z-[70] shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Header / Profile Section */}
                        <div className="p-7 pb-8 bg-[#3B3B3B] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-[#1F6F5F]/20 rounded-full -mr-16 -mt-16 blur-3xl" />
                            <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#6FCF97]/10 rounded-full -ml-8 -mb-8 blur-2xl" />

                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                    className="w-16 h-16 bg-gradient-to-br from-[#1F6F5F] to-[#164f43] rounded-[22px] flex items-center justify-center text-[#F0E9B6] text-2xl font-black shadow-xl shadow-[#1F6F5F]/30 ring-4 ring-white/10"
                                >
                                    {user?.name?.charAt(0) || 'G'}
                                </motion.div>
                                <button onClick={onClose} className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm">
                                    <X className="w-5 h-5 text-white" />
                                </button>
                            </div>

                            <div className="relative z-10">
                                <h2 className="text-xl font-black truncate tracking-tight text-[#F0E9B6]">{user?.name || 'Guest User'}</h2>
                                <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                                    <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-1.5 border border-white/5">
                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                        <span className="text-xs font-black text-[#F0E9B6]">{user?.rating?.toFixed(1) || '5.0'}</span>
                                    </div>
                                    <div className="bg-gradient-to-tr from-amber-400/90 to-yellow-500/90 px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-lg shadow-amber-500/20 backdrop-blur-sm">
                                        <Crown className="w-3 h-3 text-white" />
                                        <span className="text-[9px] font-black uppercase tracking-wider text-white">Gold</span>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-1.5 border border-white/5">
                                        <Zap className="w-3 h-3 text-[#6FCF97]" />
                                        <span className="text-[9px] font-black uppercase tracking-wider text-[#F0E9B6]">{user?.loyaltyPoints || 0} pts</span>
                                    </div>
                                </div>
                                <span className="text-xs text-[#F0E9B6]/40 font-bold mt-2 block">+91 {user?.phone || 'XXXXXXXXXX'}</span>
                            </div>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            {/* Services Grid */}
                            <div className="px-5 pt-6 pb-4">
                                <p className="text-[9px] font-black text-[#1F6F5F]/40 uppercase tracking-[0.25em] mb-3 ml-1">Services</p>
                                <div className="grid grid-cols-2 gap-2.5">
                                    {mainMenuItems.map((item, idx) => (
                                        <ServiceCard key={idx} item={item} index={idx} />
                                    ))}
                                </div>
                            </div>

                            {/* Personal Items */}
                            <div className="px-5 pb-4">
                                <p className="text-[9px] font-black text-[#1F6F5F]/40 uppercase tracking-[0.25em] mb-2 ml-1">Personal</p>
                                <div className="bg-white/30 rounded-[20px] border border-[#1F6F5F]/5 p-1.5 space-y-0.5">
                                    {personalItems.map((item, idx) => (
                                        <PersonalItem key={idx} item={item} />
                                    ))}
                                </div>
                            </div>

                            {/* Referral Card */}
                            <div className="px-5 pb-4">
                                <div className="bg-gradient-to-br from-[#1F6F5F] to-[#164f43] p-5 rounded-[24px] text-[#F0E9B6] relative overflow-hidden group shadow-xl shadow-[#1F6F5F]/15">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full -ml-6 -mb-6 blur-xl" />
                                    <div className="relative z-10 flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md shrink-0">
                                            <Gift className="w-6 h-6 text-[#F0E9B6]" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-base font-black leading-tight">Refer & Earn ₹500</h3>
                                            <p className="text-[10px] font-bold opacity-70 mt-0.5">Invite friends, get free rides</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (onReferralClick) onReferralClick();
                                                else {
                                                    navigator.clipboard.writeText('RIDEDECK500');
                                                    toast.success('Referral code copied!');
                                                }
                                            }}
                                            className="bg-[#F0E9B6] text-[#1F6F5F] px-3.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all shrink-0"
                                        >
                                            Share
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer: Mode Switch & Logout */}
                        <div className="p-5 pb-10 bg-white/40 border-t border-[#1F6F5F]/5 space-y-3">
                            {/* Mode Switch */}
                            <button
                                onClick={() => { navigate(user?.role === 'driver' ? '/rider-dashboard' : '/driver-dashboard'); onClose(); }}
                                className="w-full bg-white/50 border border-[#1F6F5F]/10 p-4 rounded-[20px] flex items-center justify-between hover:bg-white/80 transition-all group overflow-hidden relative"
                            >
                                <div className="relative z-10 flex items-center gap-3.5">
                                    <div className="w-10 h-10 bg-[#3B3B3B] rounded-xl flex items-center justify-center text-[#F0E9B6] shadow-lg group-hover:bg-[#1F6F5F] transition-colors">
                                        {user?.role === 'driver' ? <User className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[9px] font-black text-[#3B3B3B]/40 uppercase tracking-widest">Switch Mode</p>
                                        <p className="font-black text-sm text-[#3B3B3B] tracking-tight">{user?.role === 'driver' ? 'Rider Mode' : 'Driver Mode'}</p>
                                    </div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-[#3B3B3B]/20 group-hover:text-[#1F6F5F] group-hover:translate-x-1 transition-all" />
                            </button>

                            {/* Theme + Logout Row */}
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => {
                                        const theme = document.documentElement.getAttribute('data-theme');
                                        const newTheme = theme === 'premium' ? 'light' : 'premium';
                                        document.documentElement.setAttribute('data-theme', newTheme);
                                        localStorage.setItem('ride-deck-theme', newTheme);
                                        toast.success(`${newTheme === 'premium' ? 'Premium' : 'Standard'} Mode`);
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/50 rounded-xl border border-[#1F6F5F]/10 hover:bg-white/80 transition-all"
                                >
                                    {localStorage.getItem('ride-deck-theme') === 'premium'
                                        ? <Moon className="w-4 h-4 text-indigo-500" />
                                        : <Sun className="w-4 h-4 text-amber-500" />
                                    }
                                    <span className="text-xs font-black text-[#3B3B3B]/50">Theme</span>
                                </button>

                                <button
                                    onClick={handleLogout}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-rose-500/5 rounded-xl border border-rose-500/10 hover:bg-rose-500/10 transition-all"
                                >
                                    <LogOut className="w-4 h-4 text-rose-500" />
                                    <span className="text-xs font-black text-rose-500">Sign Out</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default Sidebar;
