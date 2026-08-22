import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, Users, Plus, Minus, Truck } from 'lucide-react';
import BottomSheet from '../BottomSheet';
import toast from 'react-hot-toast';

const IntercityFlow = ({ onClose, onCoordsUpdate }) => {
    const [step, setStep] = useState('location'); // location, details, searching
    const [pickup, setPickup] = useState('');
    const [dropoff, setDropoff] = useState('');
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoffCoords, setDropoffCoords] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [activeInput, setActiveInput] = useState('pickup');
    
    const [passengers, setPassengers] = useState(1);
    const [fare, setFare] = useState('');

    useEffect(() => {
        onCoordsUpdate(pickupCoords, dropoffCoords);
    }, [pickupCoords, dropoffCoords, onCoordsUpdate]);

    const handleSearch = (query) => {
        if (!query) { setSuggestions([]); return; }
        const cities = ['Delhi', 'Mumbai', 'Pune', 'Bangalore', 'Jaipur', 'Agra', 'Chandigarh'];
        setSuggestions(cities.filter(c => c.toLowerCase().includes(query.toLowerCase())));
    };

    const handleSelectLocation = (city) => {
        if (activeInput === 'pickup') {
            setPickup(city);
            setPickupCoords([28.6139, 77.2090]); // Mock Delhi
            setActiveInput('dropoff');
        } else if (activeInput === 'dropoff') {
            setDropoff(city);
            setDropoffCoords([26.9124, 75.7873]); // Mock Jaipur
            setActiveInput(null);
        }
        setSuggestions([]);
    };

    const handleNext = () => {
        if (pickup && dropoff) setStep('details');
    };

    const handleBook = () => {
        if (!fare) return toast.error("Enter fare");
        setStep('searching');
        setTimeout(() => {
            toast.success("Driver assigned!");
        }, 2000);
    };

    return (
        <>
            {step === 'location' && (
                <BottomSheet isOpen={true} onClose={onClose} title="Outstation Trip">
                    <div className="space-y-6">
                        <div className="relative">
                            <div className="absolute left-[19px] top-[24px] bottom-[24px] w-[2px] bg-zinc-200 z-0" />
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full ring-4 ring-white" />
                                    <input
                                        autoFocus
                                        value={pickup}
                                        onChange={(e) => { setPickup(e.target.value); handleSearch(e.target.value); setActiveInput('pickup'); }}
                                        placeholder="Leaving from..."
                                        className="flex-1 bg-zinc-50 p-3 rounded-xl border-transparent focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-rose-500 rounded-sm ring-4 ring-white" />
                                    <input
                                        value={dropoff}
                                        onChange={(e) => { setDropoff(e.target.value); handleSearch(e.target.value); setActiveInput('dropoff'); }}
                                        placeholder="Going to..."
                                        className="flex-1 bg-zinc-50 p-3 rounded-xl border-transparent focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Suggestions */}
                        <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                            {suggestions.map((city, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSelectLocation(city)}
                                    className="w-full flex items-center gap-4 p-3 hover:bg-zinc-50 rounded-xl transition-all text-left"
                                >
                                    <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center shrink-0">
                                        <MapPin className="w-4 h-4 text-zinc-500" />
                                    </div>
                                    <p className="font-bold text-sm text-[#1D1D1D]">{city}</p>
                                </button>
                            ))}
                        </div>

                        {pickup && dropoff && !activeInput && (
                            <button onClick={handleNext} className="w-full bg-blue-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-colors">
                                Next
                            </button>
                        )}
                    </div>
                </BottomSheet>
            )}

            {step === 'details' && (
                <BottomSheet isOpen={true} onClose={() => setStep('location')} title="Trip Details">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">When</label>
                            <div className="grid grid-cols-2 gap-3">
                                <input type="date" className="p-3 bg-zinc-50 rounded-xl font-bold outline-none" />
                                <input type="time" className="p-3 bg-zinc-50 rounded-xl font-bold outline-none" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Passengers</label>
                            <div className="flex items-center gap-4">
                                <button onClick={() => setPassengers(Math.max(1, passengers - 1))} className="p-3 bg-zinc-100 rounded-full"><Minus className="w-5 h-5" /></button>
                                <span className="text-2xl font-bold w-8 text-center">{passengers}</span>
                                <button onClick={() => setPassengers(Math.min(6, passengers + 1))} className="p-3 bg-zinc-100 rounded-full"><Plus className="w-5 h-5" /></button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Offer your fare</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400">₹</span>
                                <input
                                    type="number"
                                    className="w-full bg-zinc-50 p-4 pl-10 rounded-xl text-xl font-bold outline-none border border-transparent focus:border-blue-500"
                                    placeholder="1500"
                                    value={fare}
                                    onChange={e => setFare(e.target.value)}
                                />
                            </div>
                            <p className="text-xs text-blue-500 font-bold">Recommended: ₹1200 - ₹1800</p>
                        </div>

                        <button onClick={handleBook} className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-zinc-800 transition-colors">
                            Find Driver
                        </button>
                    </div>
                </BottomSheet>
            )}

            {step === 'searching' && (
                <BottomSheet isOpen={true} onClose={() => setStep('details')} title="Finding Drivers">
                    <div className="py-12 text-center space-y-4">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-zinc-500 font-medium">Notifying drivers for your trip to {dropoff}...</p>
                        <button onClick={() => setStep('location')} className="text-rose-500 font-bold mt-4">Cancel</button>
                    </div>
                </BottomSheet>
            )}
        </>
    );
};

export default IntercityFlow;
