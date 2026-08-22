import React, { useState, useEffect } from 'react';
import { Menu, Crown, MapPin, ChevronRight, Package, Truck, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import Map from '../components/Map';
import Sidebar from '../components/Sidebar';
import BottomSheet from '../components/BottomSheet';
import toast from 'react-hot-toast';

// Flows
import CityRideFlow from '../components/flows/CityRideFlow';
import CourierFlow from '../components/flows/CourierFlow';
import IntercityFlow from '../components/flows/IntercityFlow';

const MainDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // UI State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Flow State: 'idle', 'ride', 'courier', 'intercity'
    const [activeMode, setActiveMode] = useState('idle');
    
    // Map State
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoffCoords, setDropoffCoords] = useState(null);
    
    // Handle Routing from Sidebar
    useEffect(() => {
        if (location.pathname === '/intercity') setActiveMode('intercity');
        else if (location.pathname === '/courier') setActiveMode('courier');
        else if (location.pathname === '/rider-dashboard') setActiveMode('idle');
    }, [location.pathname]);

    const handleServiceSelect = (mode) => {
        setActiveMode(mode);
        if (mode === 'intercity') navigate('/intercity', { replace: true });
        else if (mode === 'courier') navigate('/courier', { replace: true });
        else navigate('/rider-dashboard', { replace: true });
    };

    const getBottomPadding = () => {
        if (activeMode === 'idle') return 150;
        return 400; // General padding for active flows
    };

    return (
        <div className="h-screen w-full relative bg-[#F0E9B6] overflow-hidden">
            {/* 1. Full Screen Map (Always Visible) */}
            <div className="absolute inset-0 z-0">
                <Map
                    pickup={pickupCoords}
                    dropoff={dropoffCoords}
                    bottomPadding={getBottomPadding()}
                />
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="absolute top-4 left-4 z-10 bg-[#F0E9B6] border border-[#1F6F5F]/10 p-3 rounded-full shadow-lg hover:bg-[#E5DEAC] active:scale-95 transition-all"
                >
                    <Menu className="w-6 h-6 text-[#1F6F5F]" />
                </button>
            </div>

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/* 2. Persistent "Where to?" Bar (Idle State) */}
            <AnimatePresence>
                {activeMode === 'idle' && (
                    <motion.div 
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 50, opacity: 0 }}
                        className="absolute bottom-10 left-4 right-4 z-40 space-y-4"
                    >
                        {/* Campaign Banner */}
                        <motion.div
                            className="bg-[#3B3B3B] rounded-[32px] p-6 text-[#F0E9B6] relative overflow-hidden group shadow-2xl border border-white/10"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#1F6F5F]/40 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                            <div className="flex items-center gap-5 relative z-10">
                                <div className="w-14 h-14 bg-gradient-to-br from-[#1F6F5F] to-[#164f43] rounded-2xl flex items-center justify-center text-[#F0E9B6] shadow-lg rotate-3 group-hover:rotate-0 transition-transform">
                                    <Crown className="w-8 h-8" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-black tracking-tight leading-tight">Elite Travel Awaits</h3>
                                    <p className="text-xs font-bold text-[#F0E9B6]/60 mt-1">Unlock Premium Mode for exclusive fleet.</p>
                                </div>
                                <button
                                    onClick={() => {
                                        document.documentElement.setAttribute('data-theme', 'premium');
                                        localStorage.setItem('ride-deck-theme', 'premium');
                                        toast.success('Premium Mode Activated!');
                                    }}
                                    className="bg-[#F0E9B6] text-[#1F6F5F] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-90 transition-all"
                                >
                                    Go Elite
                                </button>
                            </div>
                        </motion.div>

                        <button
                            onClick={() => handleServiceSelect('ride')}
                            className="w-full bg-[#F0E9B6] rounded-[32px] p-6 shadow-2xl border border-[#1F6F5F]/10 flex items-center gap-5 group hover:border-[#1F6F5F]/30 transition-all"
                        >
                            <div className="w-12 h-12 bg-[#1F6F5F]/10 rounded-2xl flex items-center justify-center">
                                <MapPin className="w-6 h-6 text-[#1F6F5F]" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="text-xl font-black text-[#1F6F5F] tracking-tight">Where to?</p>
                                <p className="text-sm text-[#3B3B3B]/40 font-medium">Set your destination</p>
                            </div>
                            <ChevronRight className="w-6 h-6 text-[#1F6F5F]/20 group-hover:text-[#1F6F5F] transition-colors" />
                        </button>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => handleServiceSelect('courier')}
                                className="bg-[#F0E9B6] rounded-[24px] p-4 shadow-xl border border-[#1F6F5F]/10 flex items-center gap-4 hover:border-[#6FCF97]/30 transition-all"
                            >
                                <div className="w-10 h-10 bg-[#6FCF97]/10 rounded-xl flex items-center justify-center">
                                    <Package className="w-5 h-5 text-[#1F6F5F]" />
                                </div>
                                <div className="text-left">
                                    <p className="font-bold text-sm text-[#1F6F5F]">Package</p>
                                    <p className="text-[10px] text-[#3B3B3B]/40 font-bold">Send items</p>
                                </div>
                            </button>
                            <button
                                onClick={() => handleServiceSelect('intercity')}
                                className="bg-[#F0E9B6] rounded-[24px] p-4 shadow-xl border border-[#1F6F5F]/10 flex items-center gap-4 hover:border-blue-500/30 transition-all"
                            >
                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <Truck className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="text-left">
                                    <p className="font-bold text-sm text-[#1F6F5F]">Intercity</p>
                                    <p className="text-[10px] text-[#3B3B3B]/40 font-bold">Outstation rides</p>
                                </div>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Flows */}
            {activeMode === 'ride' && (
                <CityRideFlow 
                    onClose={() => handleServiceSelect('idle')} 
                    onCoordsUpdate={(p, d) => { setPickupCoords(p); setDropoffCoords(d); }}
                />
            )}
            
            {activeMode === 'courier' && (
                <CourierFlow 
                    onClose={() => handleServiceSelect('idle')}
                    onCoordsUpdate={(p, d) => { setPickupCoords(p); setDropoffCoords(d); }}
                />
            )}
            
            {activeMode === 'intercity' && (
                <IntercityFlow 
                    onClose={() => handleServiceSelect('idle')}
                    onCoordsUpdate={(p, d) => { setPickupCoords(p); setDropoffCoords(d); }}
                />
            )}

        </div>
    );
};

export default MainDashboard;
