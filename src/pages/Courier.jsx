import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MapPin, Package, Truck, ArrowRight, Menu, CheckCircle
} from 'lucide-react';
import Map from '../components/Map';
import BottomSheet from '../components/BottomSheet';
import Sidebar from '../components/Sidebar';

const Courier = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Flow State
    const [step, setStep] = useState('idle');
    const [pickup, setPickup] = useState('');
    const [dropoff, setDropoff] = useState('');
    const [weight, setWeight] = useState('small'); // small (<10kg), medium (10-20kg), large (>20kg)
    const [doorToDoor, setDoorToDoor] = useState(false);
    const [fare, setFare] = useState('');

    // Mock locations
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoffCoords, setDropoffCoords] = useState(null);

    // Mock suggestions
    const [suggestions, setSuggestions] = useState([]);
    const [activeField, setActiveField] = useState(null);

    const handleSearch = (query) => {
        if (!query) { setSuggestions([]); return; }
        setSuggestions(['Connaught Place', 'Saket', 'Gurgaon', 'Noida'].filter(c => c.toLowerCase().includes(query.toLowerCase())));
    };

    const selectLocation = (loc) => {
        if (activeField === 'pickup') {
            setPickup(loc);
            setPickupCoords([28.6139, 77.2090]);
        } else {
            setDropoff(loc);
            setDropoffCoords([28.5355, 77.3910]);
        }
        setSuggestions([]);
        setActiveField(null);

        if (pickup && (dropoff || activeField === 'dropoff')) {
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
                            <Package className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="text-lg font-bold">Courier & Freight</p>
                            <p className="text-xs text-zinc-500">Send packages safely</p>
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
                                placeholder="Pickup location"
                                className="w-full bg-zinc-50 p-3 rounded-xl font-medium outline-none border border-transparent focus:border-[#75C058] transition-all"
                                value={pickup}
                                onChange={(e) => { setPickup(e.target.value); handleSearch(e.target.value); setActiveField('pickup'); }}
                                onFocus={() => setActiveField('pickup')}
                            />
                            <input
                                placeholder="Dropoff location"
                                className="w-full bg-zinc-50 p-3 rounded-xl font-medium outline-none border border-transparent focus:border-[#75C058] transition-all"
                                value={dropoff}
                                onChange={(e) => { setDropoff(e.target.value); handleSearch(e.target.value); setActiveField('dropoff'); }}
                                onFocus={() => setActiveField('dropoff')}
                            />
                        </div>
                    </div>

                    {suggestions.length > 0 && (
                        <div className="border-t border-zinc-100 pt-2 h-40 overflow-y-auto">
                            {suggestions.map((loc, i) => (
                                <button key={i} onClick={() => selectLocation(loc)} className="w-full text-left p-3 hover:bg-zinc-50 rounded-lg font-medium flex items-center gap-3">
                                    <div className="bg-zinc-100 p-2 rounded-full"><MapPin className="w-4 h-4 text-zinc-400" /></div>
                                    {loc}
                                </button>
                            ))}
                        </div>
                    )}

                    {pickup && dropoff && !activeField && (
                        <button onClick={() => setStep('details')} className="indrive-btn w-full">Next</button>
                    )}
                </div>
            </BottomSheet>

            {/* Step 2: Courier Details */}
            {step === 'details' && !activeField && (
                <BottomSheet isOpen={true} title="Package Details" onClose={() => setStep('idle')}>
                    <div className="space-y-6">
                        {/* Weight Class */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Weight Categories</label>
                            <div className="flex gap-3">
                                {['small', 'medium', 'large'].map(w => (
                                    <button
                                        key={w}
                                        onClick={() => setWeight(w)}
                                        className={`flex-1 p-3 rounded-xl border-2 font-bold transition-all ${weight === w ? 'border-[#75C058] bg-[#75C058]/10 text-[#75C058]' : 'border-zinc-100 text-zinc-400'}`}
                                    >
                                        {w === 'small' ? '< 10kg' : w === 'medium' ? '10-20kg' : '> 20kg'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Door to Door Toggle */}
                        <div
                            onClick={() => setDoorToDoor(!doorToDoor)}
                            className={`p-4 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${doorToDoor ? 'border-[#75C058] bg-[#75C058]/5' : 'border-zinc-100'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Truck className={`w-6 h-6 ${doorToDoor ? 'text-[#75C058]' : 'text-zinc-400'}`} />
                                <div>
                                    <p className={`font-bold ${doorToDoor ? 'text-black' : 'text-zinc-500'}`}>Door to Door Delivery</p>
                                    <p className="text-xs text-zinc-400">Driver comes to your door (+ ₹50)</p>
                                </div>
                            </div>
                            {doorToDoor && <CheckCircle className="w-5 h-5 text-[#75C058]" />}
                        </div>

                        {/* Fare */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Offer your price</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400">₹</span>
                                <input
                                    type="number"
                                    className="w-full bg-zinc-50 p-4 pl-10 rounded-xl text-xl font-bold outline-none border border-transparent focus:border-[#75C058]"
                                    placeholder="150"
                                    value={fare}
                                    onChange={e => setFare(e.target.value)}
                                />
                            </div>
                        </div>

                        <button onClick={() => setStep('searching')} className="indrive-btn w-full">Find a Courier</button>
                    </div>
                </BottomSheet>
            )}

            {/* Step 3: Searching */}
            {step === 'searching' && (
                <BottomSheet isOpen={true} title="Finding Couriers..." onClose={() => setStep('idle')}>
                    <div className="text-center py-10 space-y-4">
                        <div className="loader mx-auto" />
                        <p className="text-zinc-500">Broadcasting request to nearby couriers...</p>
                        <button onClick={() => setStep('details')} className="text-red-500 font-bold">Cancel Request</button>
                    </div>
                </BottomSheet>
            )}
        </div>
    );
};

export default Courier;
