import React, { useState, useEffect } from 'react';
import { MapPin, Package, Truck, CheckCircle } from 'lucide-react';
import BottomSheet from '../BottomSheet';
import toast from 'react-hot-toast';

const CourierFlow = ({ onClose, onCoordsUpdate }) => {
    const [step, setStep] = useState('location'); // location, details, searching
    const [pickup, setPickup] = useState('');
    const [dropoff, setDropoff] = useState('');
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoffCoords, setDropoffCoords] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [activeInput, setActiveInput] = useState('pickup');
    
    const [weight, setWeight] = useState('small');
    const [doorToDoor, setDoorToDoor] = useState(false);
    const [fare, setFare] = useState('');

    useEffect(() => {
        onCoordsUpdate(pickupCoords, dropoffCoords);
    }, [pickupCoords, dropoffCoords, onCoordsUpdate]);

    const fetchSuggestions = async (query) => {
        if (query.length < 3) return;
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5&countrycodes=in`);
            const data = await response.json();
            setSuggestions(data);
        } catch (error) {
            console.error('Error fetching suggestions:', error);
        }
    };

    const handleSelectLocation = (loc) => {
        const coords = [parseFloat(loc.lat), parseFloat(loc.lon)];
        if (activeInput === 'pickup') {
            setPickup(loc.display_name);
            setPickupCoords(coords);
            setActiveInput('dropoff');
        } else if (activeInput === 'dropoff') {
            setDropoff(loc.display_name);
            setDropoffCoords(coords);
            setActiveInput(null);
        }
        setSuggestions([]);
    };

    const handleNext = () => {
        if (pickup && dropoff) setStep('details');
    };

    const handleSearch = () => {
        if (!fare) return toast.error("Enter an offer price");
        setStep('searching');
        setTimeout(() => {
            toast.success("Courier assigned!");
        }, 2000);
    };

    return (
        <>
            {step === 'location' && (
                <BottomSheet isOpen={true} onClose={onClose} title="Send a Package">
                    <div className="space-y-6">
                        <div className="relative">
                            <div className="absolute left-[19px] top-[24px] bottom-[24px] w-[2px] bg-zinc-200 z-0" />
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-orange-500 rounded-full ring-4 ring-white" />
                                    <input
                                        autoFocus
                                        value={pickup}
                                        onChange={(e) => { setPickup(e.target.value); fetchSuggestions(e.target.value); setActiveInput('pickup'); }}
                                        placeholder="Pickup location"
                                        className="flex-1 bg-zinc-50 p-3 rounded-xl border-transparent focus:border-orange-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-rose-500 rounded-sm ring-4 ring-white" />
                                    <input
                                        value={dropoff}
                                        onChange={(e) => { setDropoff(e.target.value); fetchSuggestions(e.target.value); setActiveInput('dropoff'); }}
                                        placeholder="Dropoff location"
                                        className="flex-1 bg-zinc-50 p-3 rounded-xl border-transparent focus:border-orange-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Suggestions */}
                        <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                            {suggestions.map((loc, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSelectLocation(loc)}
                                    className="w-full flex items-center gap-4 p-3 hover:bg-zinc-50 rounded-xl transition-all text-left"
                                >
                                    <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center shrink-0">
                                        <MapPin className="w-4 h-4 text-zinc-500" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-[#1D1D1D] truncate">{loc.display_name.split(',')[0]}</p>
                                        <p className="text-xs text-[#8E8E8E] truncate">{loc.display_name}</p>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {pickup && dropoff && !activeInput && (
                            <button onClick={handleNext} className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-orange-600 transition-colors">
                                Next
                            </button>
                        )}
                    </div>
                </BottomSheet>
            )}

            {step === 'details' && (
                <BottomSheet isOpen={true} onClose={() => setStep('location')} title="Package Details">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Weight Category</label>
                            <div className="flex gap-3">
                                {['small', 'medium', 'large'].map(w => (
                                    <button
                                        key={w}
                                        onClick={() => setWeight(w)}
                                        className={`flex-1 p-3 rounded-xl border-2 font-bold transition-all ${weight === w ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-zinc-100 text-zinc-400'}`}
                                    >
                                        {w === 'small' ? '< 10kg' : w === 'medium' ? '10-20kg' : '> 20kg'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div
                            onClick={() => setDoorToDoor(!doorToDoor)}
                            className={`p-4 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${doorToDoor ? 'border-orange-500 bg-orange-50' : 'border-zinc-100'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Truck className={`w-6 h-6 ${doorToDoor ? 'text-orange-500' : 'text-zinc-400'}`} />
                                <div>
                                    <p className={`font-bold ${doorToDoor ? 'text-black' : 'text-zinc-500'}`}>Door to Door Delivery</p>
                                    <p className="text-xs text-zinc-400">Driver comes to your door (+ ₹50)</p>
                                </div>
                            </div>
                            {doorToDoor && <CheckCircle className="w-5 h-5 text-orange-500" />}
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Offer your price</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400">₹</span>
                                <input
                                    type="number"
                                    className="w-full bg-zinc-50 p-4 pl-10 rounded-xl text-xl font-bold outline-none border border-transparent focus:border-orange-500"
                                    placeholder="150"
                                    value={fare}
                                    onChange={e => setFare(e.target.value)}
                                />
                            </div>
                        </div>

                        <button onClick={handleSearch} className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-zinc-800 transition-colors">
                            Find Courier
                        </button>
                    </div>
                </BottomSheet>
            )}

            {step === 'searching' && (
                <BottomSheet isOpen={true} onClose={() => setStep('details')} title="Finding Couriers">
                    <div className="py-12 text-center space-y-4">
                        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-zinc-500 font-medium">Broadcasting request to nearby couriers...</p>
                        <button onClick={() => setStep('location')} className="text-rose-500 font-bold mt-4">Cancel</button>
                    </div>
                </BottomSheet>
            )}
        </>
    );
};

export default CourierFlow;
