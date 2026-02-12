import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MapPin, Calendar, Clock, Users, ArrowRight, Star, Shield, MessageSquare,
    Phone, X, Menu, Power, Plus, Minus
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Map from '../components/Map';
import BottomSheet from '../components/BottomSheet';
import Sidebar from '../components/Sidebar';
import { motion, AnimatePresence } from 'framer-motion';

const Intercity = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Flow State
    const [step, setStep] = useState('idle'); // idle -> details -> offer -> searching
    const [pickup, setPickup] = useState('');
    const [dropoff, setDropoff] = useState('');
    const [date, setDate] = useState('');
    const [passengers, setPassengers] = useState(1);
    const [fare, setFare] = useState('');

    // Suggestion Mock
    const [suggestions, setSuggestions] = useState([]);
    const [activeField, setActiveField] = useState(null); // 'pickup' | 'dropoff'

    // Mock Coordinations for visualization
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoffCoords, setDropoffCoords] = useState(null);

    const handleSearch = (query) => {
        if (!query) { setSuggestions([]); return; }
        // Mock suggestions for Intercity typically involve cities, not streets
        const cities = ['Delhi', 'Mumbai', 'Pune', 'Bangalore', 'Jaipur', 'Agra', 'Chandigarh'];
        setSuggestions(cities.filter(c => c.toLowerCase().includes(query.toLowerCase())));
    };

    const selectLocation = (city) => {
        if (activeField === 'pickup') {
            setPickup(city);
            setPickupCoords([28.6139, 77.2090]); // Mock Delhi
        } else {
            setDropoff(city);
            setDropoffCoords([26.9124, 75.7873]); // Mock Jaipur
        }
        setSuggestions([]);
        setActiveField(null);

        if (activeField === 'pickup' && !dropoff) {
            // Focus dropoff?
        } else if (pickup && (dropoff || activeField === 'dropoff')) {
            setStep('details');
        }
    };

    return (
        <div className="h-screen w-full relative bg-[#F2F2F2] overflow-hidden">
            <div className="absolute inset-0 z-0">
                <Map
                    pickupCoords={pickupCoords}
                    dropoffCoords={dropoffCoords}
                    bottomPadding={step === 'idle' ? 150 : 400}
                />
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="absolute top-4 left-4 z-10 bg-white p-3 rounded-full shadow-lg"
                >
                    <Menu className="w-6 h-6 text-black" />
                </button>
            </div>

            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Persistent Bar */}
            {step === 'idle' && (
                <div className="absolute bottom-8 left-4 right-4 z-40">
                    <div className="bg-white rounded-2xl shadow-xl p-4 flex gap-4 items-center cursor-pointer" onClick={() => { setStep('location'); setActiveField('pickup'); }}>
                        <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-[#75C058]">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="text-lg font-bold">City to City</p>
                            <p className="text-xs text-zinc-500">Travel comfortably</p>
                        </div>
                        <div className="bg-zinc-100 p-2 rounded-full">
                            <ArrowRight className="w-5 h-5 text-zinc-400" />
                        </div>
                    </div>
                </div>
            )}

            {/* Step 1: Location Input */}
            <BottomSheet isOpen={step === 'location' || (step === 'details' && activeField)} title="Route" onClose={() => setStep('idle')}>
                <div className="space-y-4">
                    <div className="flex gap-3">
                        <div className="flex flex-col items-center pt-3 gap-1">
                            <div className="w-2 h-2 bg-[#75C058] rounded-full" />
                            <div className="w-[1px] h-8 bg-zinc-200" />
                            <div className="w-2 h-2 border border-zinc-400 rounded-sm" />
                        </div>
                        <div className="flex-1 space-y-3">
                            <input
                                placeholder="Leaving from..."
                                className="w-full bg-zinc-50 p-3 rounded-xl font-medium outline-none border border-transparent focus:border-[#75C058] transition-all"
                                value={pickup}
                                onChange={(e) => { setPickup(e.target.value); handleSearch(e.target.value); setActiveField('pickup'); }}
                                onFocus={() => setActiveField('pickup')}
                            />
                            <input
                                placeholder="Going to..."
                                className="w-full bg-zinc-50 p-3 rounded-xl font-medium outline-none border border-transparent focus:border-[#75C058] transition-all"
                                value={dropoff}
                                onChange={(e) => { setDropoff(e.target.value); handleSearch(e.target.value); setActiveField('dropoff'); }}
                                onFocus={() => setActiveField('dropoff')}
                            />
                        </div>
                    </div>

                    {suggestions.length > 0 && (
                        <div className="border-t border-zinc-100 pt-2 h-40 overflow-y-auto">
                            {suggestions.map((city, i) => (
                                <button key={i} onClick={() => selectLocation(city)} className="w-full text-left p-3 hover:bg-zinc-50 rounded-lg font-medium flex items-center gap-3">
                                    <div className="bg-zinc-100 p-2 rounded-full"><MapPin className="w-4 h-4 text-zinc-400" /></div>
                                    {city}
                                </button>
                            ))}
                        </div>
                    )}

                    {pickup && dropoff && !activeField && (
                        <button onClick={() => setStep('details')} className="indrive-btn w-full">Next</button>
                    )}
                </div>
            </BottomSheet>

            {/* Step 2: Trip Details */}
            {step === 'details' && !activeField && (
                <BottomSheet isOpen={true} title="Trip Details" onClose={() => setStep('idle')}>
                    <div className="space-y-6">
                        {/* Date Picker */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">When</label>
                            <div className="grid grid-cols-2 gap-3">
                                <input type="date" className="p-3 bg-zinc-50 rounded-xl font-bold outline-none" />
                                <input type="time" className="p-3 bg-zinc-50 rounded-xl font-bold outline-none" />
                            </div>
                        </div>

                        {/* Passengers */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Passengers</label>
                            <div className="flex items-center gap-4">
                                <button onClick={() => setPassengers(Math.max(1, passengers - 1))} className="p-3 bg-zinc-100 rounded-full"><Minus className="w-5 h-5" /></button>
                                <span className="text-2xl font-bold w-8 text-center">{passengers}</span>
                                <button onClick={() => setPassengers(Math.min(4, passengers + 1))} className="p-3 bg-zinc-100 rounded-full"><Plus className="w-5 h-5" /></button>
                            </div>
                        </div>

                        {/* Fare */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Offer your fare</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400">₹</span>
                                <input
                                    type="number"
                                    className="w-full bg-zinc-50 p-4 pl-10 rounded-xl text-xl font-bold outline-none border border-transparent focus:border-[#75C058]"
                                    placeholder="1500"
                                    value={fare}
                                    onChange={e => setFare(e.target.value)}
                                />
                            </div>
                            <p className="text-xs text-[#75C058] font-bold">Recommended: ₹1200 - ₹1800</p>
                        </div>

                        <button onClick={() => setStep('searching')} className="indrive-btn w-full">Find a Driver</button>
                    </div>
                </BottomSheet>
            )}

            {/* Step 3: Searching */}
            {step === 'searching' && (
                <BottomSheet isOpen={true} title="Finding Drivers..." onClose={() => setStep('idle')}>
                    <div className="text-center py-10 space-y-4">
                        <div className="loader mx-auto" />
                        <p className="text-zinc-500">Notifying drivers for your trip to {dropoff}...</p>
                        <button onClick={() => setStep('details')} className="text-red-500 font-bold">Cancel Request</button>
                    </div>
                </BottomSheet>
            )}
        </div>
    );
};

export default Intercity;
