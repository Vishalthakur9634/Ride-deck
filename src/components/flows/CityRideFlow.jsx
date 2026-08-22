import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  MapPin, Navigation, Clock, ChevronRight, Star, 
  Shield, X, Plus, Car, User as UserIcon, 
  TrendingUp, Zap, CheckCircle2, AlertCircle, 
  MessageCircle, Phone, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BottomSheet from '../BottomSheet';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const VEHICLE_TYPES = [
  { id: 'go', name: 'RideDeck Go', icon: '🚗', description: 'Affordable, everyday rides', capacity: 4 },
  { id: 'premier', name: 'Premier', icon: '✨', description: 'Top-rated drivers, newer cars', capacity: 4 },
  { id: 'xl', name: 'RideDeck XL', icon: '🚐', description: 'SUV for 6 passengers', capacity: 6 },
  { id: 'auto', name: 'Auto', icon: '🛺', description: 'Reliable 3-wheelers', capacity: 3 },
  { id: 'bike', name: 'Bike', icon: '🏍️', description: 'Fastest for traffic', capacity: 1 },
];

const CityRideFlow = ({ onClose, onCoordsUpdate }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  // ─── Flow State ────────────────────────────────────────────────────────────
  const [step, setStep] = useState('destination'); // destination, fare_estimate, negotiating, accepted
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState('pickup');
  
  const [estimates, setEstimates] = useState(null);
  const [selectedTier, setSelectedTier] = useState('go');
  const [offerAmount, setOfferAmount] = useState(0);
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [offers, setOffers] = useState([]); // Real-time marketplace offers
  const [currentRide, setCurrentRide] = useState(null);
  const [isFallbackTriggered, setIsFallbackTriggered] = useState(false);
  const [countdown, setCountdown] = useState(90);

  const offerSoundRef = useRef(null);

  // Update map coords in parent
  useEffect(() => {
    onCoordsUpdate(pickupCoords, dropoffCoords);
  }, [pickupCoords, dropoffCoords, onCoordsUpdate]);

  // ─── Socket Listeners ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;
    
    const handleNewOffer = (data) => {
      console.log('New offer received:', data);
      setOffers(prev => {
        // Replace existing offer from same driver or add new
        const index = prev.findIndex(o => o.driverId === data.offer.driverId);
        if (index >= 0) {
          const newOffers = [...prev];
          newOffers[index] = data.offer;
          return newOffers;
        }
        return [data.offer, ...prev];
      });
      toast.success(`New offer: ₹${data.offer.amount}`, { icon: '💰', duration: 2000 });
    };

    const handleFallbackTriggered = (data) => {
      console.log('Fallback triggered:', data);
      setIsFallbackTriggered(true);
    };

    const handleRideAccepted = (ride) => {
      setCurrentRide(ride);
      setStep('accepted');
      setIsNegotiating(false);
      toast.success(`${ride.driverId?.name || 'Driver'} is on the way!`, { icon: '🚖' });
    };

    const handleRideStatusUpdate = (ride) => {
      setCurrentRide(ride);
      if (ride.status === 'arrived') {
        toast('Driver has arrived!', { icon: '📍' });
      } else if (ride.status === 'started') {
        toast.success('Trip started! Have a safe journey.');
      } else if (ride.status === 'completed') {
        toast.success('Trip completed! Redirecting to review...');
        setTimeout(() => onClose(), 2000);
      }
    };

    const handleLocationUpdate = (data) => {
      // Handled by Map.jsx but we can keep track of distance/ETA here too
    };

    socket.on('newOffer', handleNewOffer);
    socket.on('fallback_driver_triggered', handleFallbackTriggered);
    socket.on('rideAccepted', handleRideAccepted);
    socket.on('rideStatusUpdate', handleRideStatusUpdate);
    socket.on('location-update', handleLocationUpdate);
    
    return () => {
      socket.off('newOffer', handleNewOffer);
      socket.off('fallback_driver_triggered', handleFallbackTriggered);
      socket.off('rideAccepted', handleRideAccepted);
      socket.off('rideStatusUpdate', handleRideStatusUpdate);
      socket.off('location-update', handleLocationUpdate);
    };
  }, [socket, onClose]);

  // ─── Actions ───────────────────────────────────────────────────────────────
  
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

  const getFareEstimate = async () => {
    if (!pickupCoords || !dropoffCoords) return;
    try {
      const res = await fetch(`${API_URL}/api/rides/estimate-fare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          pickupCoords: { lat: pickupCoords[0], lng: pickupCoords[1] },
          dropoffCoords: { lat: dropoffCoords[0], lng: dropoffCoords[1] }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setEstimates(data.estimates);
        setOfferAmount(data.estimates[selectedTier]);
        setStep('fare_estimate');
      }
    } catch (e) {
      toast.error("Failed to get estimates");
    }
  };

  const handleBook = async () => {
    setStep('negotiating');
    setIsNegotiating(true);
    setCountdown(90);
    
    try {
      const payload = {
        pickup,
        dropoff,
        pickupCoords: { lat: pickupCoords[0], lng: pickupCoords[1] },
        dropoffCoords: { lat: dropoffCoords[0], lng: dropoffCoords[1] },
        fare: Number(offerAmount),
        vehicleType: selectedTier,
        paymentMethod: 'cash'
      };

      const res = await fetch(`${API_URL}/api/rides/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentRide(data);
        toast.success(`Broadcasting your offer to drivers...`);
      } else {
        const err = await res.json();
        toast.error(err.message || 'Booking failed');
        setStep('fare_estimate');
      }
    } catch (error) {
      toast.error('Network error');
      setStep('fare_estimate');
    }
  };

  const handleAcceptOffer = async (offer) => {
    try {
      const res = await fetch(`${API_URL}/api/rides/accept-offer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          rideId: currentRide._id,
          driverId: offer.driverId,
          amount: offer.amount
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentRide(data);
        setStep('accepted');
        setIsNegotiating(false);
      } else {
        const err = await res.json();
        toast.error(err.message || "Failed to accept offer");
      }
    } catch (e) {
      toast.error("Network error");
    }
  };

  // ─── Render Components ─────────────────────────────────────────────────────

  const renderDestination = () => (
    <div className="space-y-6">
      <div className="relative">
        <div className="absolute left-[19px] top-[24px] bottom-[24px] w-[2px] bg-[#1F6F5F]/10 z-0" />
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-[#1F6F5F] rounded-full ring-4 ring-[#F0E9B6]" />
            <input
              autoFocus
              value={pickup}
              onChange={(e) => { setPickup(e.target.value); fetchSuggestions(e.target.value); setActiveInput('pickup'); }}
              onFocus={() => setActiveInput('pickup')}
              placeholder="Pickup location"
              className="flex-1 bg-white/40 p-4 rounded-xl border border-transparent focus:border-[#1F6F5F]/30 transition-all outline-none text-[#3B3B3B] font-bold shadow-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-rose-500 rounded-sm ring-4 ring-[#F0E9B6]" />
            <input
              value={dropoff}
              onChange={(e) => { setDropoff(e.target.value); fetchSuggestions(e.target.value); setActiveInput('dropoff'); }}
              onFocus={() => setActiveInput('dropoff')}
              placeholder="Where to?"
              className="flex-1 bg-white/40 p-4 rounded-xl border border-transparent focus:border-[#1F6F5F]/30 transition-all outline-none text-[#3B3B3B] font-bold shadow-sm"
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-2 space-y-2 max-h-40 overflow-y-auto no-scrollbar bg-white/20 rounded-2xl p-2"
          >
            {suggestions.map((loc, i) => (
              <button
                key={i}
                onClick={() => handleSelectLocation(loc)}
                className="w-full flex items-center gap-4 p-3 hover:bg-[#1F6F5F]/5 rounded-xl transition-all text-left group"
              >
                <div className="w-8 h-8 bg-white/40 rounded-full flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#1F6F5F]" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#3B3B3B] truncate">{loc.display_name.split(',')[0]}</p>
                  <p className="text-xs text-[#3B3B3B]/40 truncate">{loc.display_name}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {pickupCoords && dropoffCoords && !activeInput && (
        <motion.button 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={getFareEstimate} 
          className="indrive-btn w-full flex items-center justify-center gap-2 group"
        >
          Check Prices <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </motion.button>
      )}
    </div>
  );

  const renderFareEstimate = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 p-4 bg-white/40 rounded-2xl border border-[#1F6F5F]/10 shadow-sm">
        <div className="w-12 h-12 bg-[#1F6F5F] rounded-2xl flex items-center justify-center text-[#F0E9B6]">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-black text-[#1F6F5F]">Surge Alert</h4>
          <p className="text-xs text-[#3B3B3B]/60 font-bold">Prices are slightly higher due to demand</p>
        </div>
        <div className="ml-auto text-right">
          <span className="bg-rose-100 text-rose-600 text-[10px] font-black px-2 py-1 rounded-full uppercase">High Demand</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto no-scrollbar pr-1">
        {VEHICLE_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => { setSelectedTier(type.id); setOfferAmount(estimates[type.id]); }}
            className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all text-left ${
              selectedTier === type.id 
                ? 'border-[#1F6F5F] bg-[#1F6F5F]/5 ring-4 ring-[#1F6F5F]/5' 
                : 'border-transparent bg-white/40 hover:border-[#1F6F5F]/20'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{type.icon}</span>
              <div>
                <h4 className={`font-black ${selectedTier === type.id ? 'text-[#1F6F5F]' : 'text-[#3B3B3B]'}`}>{type.name}</h4>
                <p className="text-[10px] text-[#3B3B3B]/40 font-bold">{type.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-black text-[#1F6F5F]">₹{estimates ? estimates[type.id] : '...'}</p>
              <p className="text-[10px] text-[#3B3B3B]/40 font-black uppercase tracking-tighter">Fastest</p>
            </div>
          </button>
        ))}
      </div>

      <div className="p-4 bg-white/60 rounded-3xl border border-[#1F6F5F]/5 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#3B3B3B]/60">
          <span>Rider's Fair Offer</span>
          <span className="text-[#1F6F5F]">Adjustable</span>
        </div>
        <div className="flex items-center justify-center gap-6">
          <button onClick={() => setOfferAmount(prev => Math.max(0, prev - 10))} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md text-[#1F6F5F] hover:bg-rose-50">-</button>
          <div className="text-4xl font-black text-[#1F6F5F]">₹{offerAmount}</div>
          <button onClick={() => setOfferAmount(prev => prev + 10)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md text-[#1F6F5F] hover:bg-emerald-50">+</button>
        </div>
      </div>

      <button onClick={handleBook} className="indrive-btn w-full">
        Send Offer to Marketplace
      </button>
    </div>
  );

  const renderNegotiating = () => (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <div className="flex items-center justify-center gap-2">
          <div className="online-dot" />
          <h3 className="text-lg font-black text-[#1F6F5F]">Live Marketplace</h3>
        </div>
        <p className="text-xs text-[#3B3B3B]/40 font-bold uppercase tracking-widest">Finding best offers near you</p>
      </div>

      <div className="flex items-center justify-center py-4 relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 border-4 border-[#1F6F5F]/5 rounded-full" />
          <div className="w-24 h-24 border-4 border-[#1F6F5F]/10 rounded-full" />
        </div>
        <div className="relative w-16 h-16 bg-[#1F6F5F] rounded-full flex items-center justify-center shadow-xl z-10">
          <Zap className="w-8 h-8 text-[#F0E9B6] animate-pulse" />
        </div>
      </div>

      <div className="space-y-4 min-h-[120px]">
        <AnimatePresence mode="popLayout">
          {offers.length === 0 ? (
            <motion.div 
              key="loading-offers"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8 bg-white/30 rounded-3xl border border-dashed border-[#1F6F5F]/20"
            >
              {isFallbackTriggered ? (
                <div className="space-y-2">
                  <p className="text-sm font-bold text-[#1F6F5F]/60">Matching you with a verified partner...</p>
                  <div className="flex gap-1 justify-center">
                    <div className="w-1.5 h-1.5 bg-[#1F6F5F]/40 rounded-full connecting-dot" />
                    <div className="w-1.5 h-1.5 bg-[#1F6F5F]/40 rounded-full connecting-dot" />
                    <div className="w-1.5 h-1.5 bg-[#1F6F5F]/40 rounded-full connecting-dot" />
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#3B3B3B]/40">Broadcasting request to 15 nearby drivers...</p>
              )}
            </motion.div>
          ) : (
            offers.map((offer) => (
              <motion.div 
                key={offer.driverId}
                layout
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
                className="bg-white p-4 rounded-3xl shadow-premium border border-[#1F6F5F]/5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#1F6F5F]/5 rounded-2xl overflow-hidden relative">
                    {offer.avatar ? (
                      <img src={offer.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><UserIcon className="w-8 h-8 text-[#1F6F5F]/20" /></div>
                    )}
                    <div className="absolute bottom-1 right-1 bg-[#FFC043] text-[8px] font-black px-1.5 rounded-full flex items-center gap-0.5">
                      <Star className="w-2 h-2 fill-current" /> {offer.rating}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-black text-[#1F6F5F] text-sm">{offer.driverName}</h4>
                    <p className="text-[10px] font-bold text-[#3B3B3B]/40 uppercase">{offer.vehicleName || offer.vehicleType}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-[#6FCF97]" />
                      <span className="text-xs font-black text-[#6FCF97]">{offer.eta} min</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <p className="text-2xl font-black text-[#1F6F5F]">₹{offer.amount}</p>
                  <button 
                    onClick={() => handleAcceptOffer(offer)}
                    className="bg-[#1F6F5F] text-[#F0E9B6] px-5 py-2 rounded-xl text-xs font-black hover:bg-[#164f43] transition-all"
                  >
                    Accept
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="p-4 bg-[#1F6F5F]/5 rounded-2xl border border-[#1F6F5F]/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
          <span className="text-xs font-bold text-[#3B3B3B]/60 italic">Your offer: ₹{offerAmount}</span>
        </div>
        <button onClick={() => setStep('fare_estimate')} className="text-xs font-black text-[#1F6F5F] hover:underline">Change</button>
      </div>

      <button onClick={() => { setStep('destination'); setOffers([]); }} className="w-full text-rose-500 font-black text-sm hover:underline">Cancel Request</button>
    </div>
  );

  const renderAccepted = () => (
    <div className="space-y-6 pb-2">
      <div className="bg-[#3B3B3B] p-6 rounded-[32px] shadow-float-dark relative overflow-hidden">
        {/* Abstract background element */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#1F6F5F]/20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center relative overflow-hidden">
                {currentRide?.driverId?.avatar ? (
                  <img src={currentRide.driverId.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Car className="w-10 h-10 text-[#F0E9B6]" />
                )}
              </div>
              <div>
                <h4 className="font-black text-2xl text-white">{currentRide?.driverId?.name || 'Driver'}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="bg-[#6FCF97] text-[#1F6F5F] text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Verified</span>
                  <p className="text-[#F0E9B6]/60 font-black text-xs">{currentRide?.driverId?.vehicleNumber || 'UP32 AB 1234'}</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-[#6FCF97]">₹{currentRide?.fare}</p>
              <div className="mt-1 flex items-center justify-end gap-1">
                <Star className="w-3 h-3 fill-[#FFC043] text-[#FFC043]" />
                <span className="text-xs font-black text-[#F0E9B6]">{currentRide?.driverId?.rating || '4.9'}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <div className="flex-1 bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Share OTP</p>
                <p className="text-2xl font-black text-[#F0E9B6] tracking-[4px]">{currentRide?.otp}</p>
              </div>
              <Shield className="w-6 h-6 text-[#6FCF97]/40" />
            </div>
            <button className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all">
              <Phone className="w-6 h-6 text-[#F0E9B6]" />
            </button>
            <button className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all">
              <MessageCircle className="w-6 h-6 text-[#F0E9B6]" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3 bg-white/40 p-5 rounded-3xl border border-[#1F6F5F]/5">
        <div className="flex items-start gap-4">
          <div className="mt-1.5 w-2 h-2 bg-[#6FCF97] rounded-full ring-4 ring-[#6FCF97]/10" />
          <div className="min-w-0">
            <p className="text-[10px] font-black text-[#3B3B3B]/30 uppercase tracking-widest">Pickup</p>
            <p className="text-sm font-bold text-[#3B3B3B] line-clamp-1">{pickup}</p>
          </div>
        </div>
        <div className="h-4 ml-1 border-l-2 border-dashed border-[#1F6F5F]/10" />
        <div className="flex items-start gap-4">
          <div className="mt-1.5 w-2 h-2 bg-rose-500 rounded-sm ring-4 ring-rose-500/10" />
          <div className="min-w-0">
            <p className="text-[10px] font-black text-[#3B3B3B]/30 uppercase tracking-widest">Dropoff</p>
            <p className="text-sm font-bold text-[#3B3B3B] line-clamp-1">{dropoff}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-[#3B3B3B]/40 text-xs font-bold">
        <CheckCircle2 className="w-4 h-4" />
        <span>Your ride is protected by RideDeck Safety Plus</span>
      </div>
    </div>
  );

  return (
    <>
      <BottomSheet 
        isOpen={true} 
        onClose={onClose} 
        title={
          step === 'destination' ? 'Plan your ride' :
          step === 'fare_estimate' ? 'Select Service' :
          step === 'negotiating' ? 'Live Offers' :
          'Ride in Progress'
        }
        showClose={step !== 'accepted'}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {step === 'destination' && renderDestination()}
            {step === 'fare_estimate' && renderFareEstimate()}
            {step === 'negotiating' && renderNegotiating()}
            {step === 'accepted' && renderAccepted()}
          </motion.div>
        </AnimatePresence>
      </BottomSheet>
    </>
  );
};

export default CityRideFlow;
