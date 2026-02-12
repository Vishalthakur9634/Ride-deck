import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Calendar, ChevronRight, Star, Shield, MessageSquare, Phone, X, ArrowRight, Info, CreditCard, User, Gift, Bell, Share2, AlertTriangle, Music, Award, ChevronDown, Car, Banknote, Menu, Ticket, Plus, Package, Box, Truck, Trash2, Briefcase, Heart, Send, Bike, Snowflake, Users, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import Map from '../components/Map';
import Modal from '../components/Modal';
import Skeleton from '../components/Skeleton';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import InRideOffer from '../components/InRideOffer';
import BottomSheet from '../components/BottomSheet';
import Sidebar from '../components/Sidebar';
import SafetyShield from '../components/SafetyShield';

const RiderDashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Ride State
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [stops, setStops] = useState([]); // [{id, address, coords}]
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState(null); // 'pickup', 'dropoff', or 'stop-0', 'stop-1'...

  // App State
  const [step, setStep] = useState('idle'); // idle, destination, offer, searching, booked, in-ride, completed
  const [rideStatus, setRideStatus] = useState('idle');
  const [currentRide, setCurrentRide] = useState(null);
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState('');

  // Data
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [estimates, setEstimates] = useState(null);
  const [driver, setDriver] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState('go');

  // Offer
  const [offerAmount, setOfferAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [riderName, setRiderName] = useState('');
  const [bookingForSelf, setBookingForSelf] = useState(true);
  const [isDelivery, setIsDelivery] = useState(false);
  const [packageType, setPackageType] = useState('Document');
  const [packageSize, setPackageSize] = useState('small');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [packageWeight, setPackageWeight] = useState('');
  const [newPlace, setNewPlace] = useState({ name: '', address: '', lat: null, lng: null, icon: 'map-pin' });
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [messages, setMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  const togglePreference = (pref) => {
    setSelectedPreferences(prev =>
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const handleAddSavedPlace = async () => {
    if (!newPlace.name || !newPlace.address) return toast.error('Fill all fields');
    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/users/saved-places`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify(newPlace)
      });
      if (resp.ok) {
        const places = await resp.json();
        updateUser({ savedPlaces: places });
        setShowSavedPlaces(false);
        setNewPlace({ name: '', address: '', lat: null, lng: null, icon: 'map-pin' });
        toast.success('Place saved!');
      }
    } catch (e) { toast.error('Failed to save'); }
  };

  const handleDeleteSavedPlace = async (id) => {
    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/users/saved-places/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (resp.ok) {
        const places = await resp.json();
        updateUser({ savedPlaces: places });
        toast.success('Place removed');
      }
    } catch (e) { toast.error('Failed to delete'); }
  };

  // UI
  const [loading, setLoading] = useState(true);
  const [showSavedPlaces, setShowSavedPlaces] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [hasSeenOffer, setHasSeenOffer] = useState(false);

  // Modals
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [isBooking, setIsBooking] = useState(false);
  const [review, setReview] = useState('');
  const [showReserve, setShowReserve] = useState(false);
  const [reserveDate, setReserveDate] = useState('');
  const [reserveTime, setReserveTime] = useState('');
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showCouponsModal, setShowCouponsModal] = useState(false);
  const [showSplitFareModal, setShowSplitFareModal] = useState(false);

  const mockDemandLocations = [
    { lat: 28.6139, lng: 77.2090, radius: 2000, color: '#75C058' },
    { lat: 28.5355, lng: 77.3910, radius: 1500, color: '#FFC043' },
    { lat: 28.7041, lng: 77.1025, radius: 2500, color: '#FF5252' },
  ];

  useEffect(() => {
    if (couponCode === 'IND50' && discount === 0) {
      setDiscount(50);
      toast.success('Coupon Applied: ₹50 Off!');
    } else if (couponCode.length > 5 && couponCode !== 'IND50') {
      setDiscount(0);
    }
  }, [couponCode]);

  // --- Logic Hooks (Preserved) ---

  useEffect(() => {
    const fetchCurrentRide = async () => {
      if (!user?.token) return;
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/my-ride`, {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        if (response.ok) {
          const ride = await response.json();
          if (ride) {
            setCurrentRide(ride);
            if (ride.status === 'searching') {
              setRideStatus('searching');
              setStep('searching');
              setIsNegotiating(true);
            } else {
              setRideStatus(ride.status);
              // Map status to step
              if (ride.status === 'accepted' || ride.status === 'arrived') setStep('booked');
              else if (ride.status === 'started') setStep('in-ride');
              else if (ride.status === 'completed') setStep('completed');
            }
            if (ride.driverId) setDriver(ride.driverId);
            setPickup(ride.pickup.address);
            setDropoff(ride.dropoff.address);
            setPickupCoords([ride.pickup.lat, ride.pickup.lng]);
            setDropoffCoords([ride.dropoff.lat, ride.dropoff.lng]);
          }
        }
      } catch (error) {
        console.error('Error fetching current ride:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentRide();
  }, [user?.token]);

  useEffect(() => {
    if (!socket) return;

    socket.on('rideAccepted', (data) => {
      setDriver(data.driverId);
      setCurrentRide(data);
      setRideStatus('booked');
      setStep('booked');
      setIsNegotiating(false);
      toast.success('Driver accepted your offer!');
    });

    socket.on('rideStatusUpdate', (data) => {
      setCurrentRide(data);
      if (data.status === 'arrived') {
        toast.success('Your driver has arrived!', { icon: '🏁', duration: 6000 });
      } else if (data.status === 'started') {
        toast.success('Trip started! Have a safe journey.', { icon: '🚀' });
      } else if (data.status === 'completed') {
        toast.success('Trip completed! Thank you for riding.', { icon: '🎉' });
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        setShowRatingModal(true);
        setStep('idle');
        setCurrentRide(null);
      } else if (data.status === 'cancelled') {
        setRideStatus('idle');
        setStep('idle');
        setDriver(null);
        setCurrentRide(null);
        setIsNegotiating(false);
        toast.error('Ride was cancelled');
      }
    });

    socket.on('newOffer', (data) => {
      if (currentRide && currentRide._id === data.rideId) {
        setCurrentRide(prev => {
          const updatedOffers = [...(prev.offers || [])];
          const existingIndex = updatedOffers.findIndex(o => o.driverId === data.offer.driverId);
          if (existingIndex >= 0) {
            updatedOffers[existingIndex] = data.offer;
          } else {
            updatedOffers.push(data.offer);
          }
          return { ...prev, offers: updatedOffers };
        });
        toast('New offer!', { icon: '🔔' });
      }
    });

    socket.on('location-update', (data) => {
      setDriver(prev => {
        if (prev && prev._id === data.driverId) {
          return { ...prev, location: data.location };
        }
        return prev;
      });
    });

    socket.on('newMessage', (data) => {
      if (currentRide && currentRide._id === data.rideId) {
        setMessages(prev => [...prev, data.message]);
        if (!showChat) toast(`New message: ${data.message.text}`, { icon: '💬' });
      }
    });

    return () => {
      socket.off('rideAccepted');
      socket.off('newOffer');
      socket.off('rideStatusUpdate');
      socket.off('location-update');
      socket.off('newMessage');
    };
  }, [socket, currentRide, showChat]);

  const sendMessage = async (textOverride = null) => {
    const textToSend = textOverride || newMessage;
    if (!currentRide || !textToSend.trim()) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/${currentRide._id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ text: textToSend })
      });
      if (response.ok) {
        const msg = await response.json();
        setMessages(prev => [...prev, msg]);
        if (!textOverride) setNewMessage('');
      }
    } catch (e) { console.error(e); }
  };

  // --- Handlers ---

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
    } else if (activeInput === 'dropoff') {
      setDropoff(loc.display_name);
      setDropoffCoords(coords);
    } else if (activeInput && activeInput.startsWith('stop-')) {
      const index = parseInt(activeInput.split('-')[1]);
      setStops(prev => {
        const newStops = [...prev];
        newStops[index] = { ...newStops[index], address: loc.display_name, coordinates: coords };
        return newStops;
      });
    }

    setSuggestions([]);

    // Auto-advance logic could go here but skipping for simplicity with stops
    if (activeInput === 'pickup' && !dropoff) {
      setActiveInput('dropoff');
    } else {
      setActiveInput(null);
    }
  };

  const handleRouteFound = async ({ distance, duration }) => {
    setDistance(distance);
    setDuration(duration);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/estimate-fare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          distance,
          duration,
          pickupCoords: pickupCoords ? { lat: pickupCoords[0], lng: pickupCoords[1] } : null
        })
      });
      const data = await response.json();
      if (response.ok) {
        const defaultVehicle = 'go'; // Moved up
        let defaultFare = data.estimates[defaultVehicle];
        if (selectedPreferences.includes('Insurance')) defaultFare += 5;

        setEstimates(data.estimates);
        setSelectedVehicle(defaultVehicle);
        setOfferAmount(defaultFare);
        if (step === 'destination') setStep('offer');
      }
    } catch (error) {
      console.error('Estimate error', error);
    }
  };

  const handleRequestRide = async () => {
    if (!offerAmount) return toast.error('Enter an offer amount');
    setRideStatus('searching');
    setStep('searching');
    setIsNegotiating(true);
    setIsBooking(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          pickup,
          dropoff,
          pickupCoords: { lat: pickupCoords[0], lng: pickupCoords[1] },
          dropoffCoords: { lat: dropoffCoords[0], lng: dropoffCoords[1] },
          vehicleType: selectedVehicle,
          fare: parseInt(offerAmount),
          paymentMethod,
          stops: stops.filter(s => s.address && s.coordinates),
          isDelivery,
          deliveryDetails: isDelivery ? {
            packageType,
            packageSize,
            receiverName,
            receiverPhone,
            weight: packageWeight
          } : null,
          preferences: selectedPreferences
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setRideStatus('idle');
        setStep('offer');
        toast.error(data.message || 'Failed');
      } else {
        setCurrentRide(data);
      }
    } catch (error) {
      toast.error('Error booking ride');
      setRideStatus('idle');
      setStep('offer');
    } finally {
      setIsBooking(false);
    }
  };

  const handleAcceptOffer = async (driverId, amount) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/accept-offer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          rideId: currentRide._id,
          driverId,
          amount
        })
      });
      const data = await response.json();
      if (response.ok) {
        setCurrentRide(data);
        setRideStatus('booked');
        setStep('booked');
        setIsNegotiating(false);
        setDriver(data.driverId);
        toast.success('Ride confirmed!');
      }
    } catch (error) {
      toast.error('Error accepting offer');
    }
  };

  const handleCancelRide = async () => {
    if (!currentRide) return;
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId: currentRide._id, status: 'cancelled' })
      });
      setRideStatus('idle');
      setStep('idle');
      setCurrentRide(null);
      setDriver(null);
      toast.success('Ride cancelled');
    } catch (e) { toast.error('Failed to cancel'); }
  };

  // Phase 7: Negotiation State
  const [counterInput, setCounterInput] = useState({}); // { driverId: amount }
  const [activeCounterId, setActiveCounterId] = useState(null); // driverId being countered

  const handleBoostFare = async (increment = 10) => {
    if (!currentRide) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/boost-fare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ rideId: currentRide._id, increment })
      });
      if (response.ok) {
        const updatedRide = await response.json();
        setCurrentRide(updatedRide);
        setOfferAmount(updatedRide.fare);
        toast.success(`Fare boosted to ₹${updatedRide.fare}`);
      }
    } catch (e) {
      toast.error('Failed to boost fare');
    }
  };

  const handleCounterDriver = async (driverId, amount) => {
    if (!amount) return;
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/counter-driver`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ rideId: currentRide._id, driverId, amount })
      });
      toast.success('Counter offer sent!');
      setActiveCounterId(null);
    } catch (e) {
      toast.error('Failed to send counter');
    }
  };

  const handleSubmitRating = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/${currentRide._id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rating, review })
      });
      toast.success('Rating submitted!');
      setShowRatingModal(false);
      setStep('idle');
      setCurrentRide(null);
      setPickup('');
      setDropoff('');
      setPickupCoords(null);
      setDropoffCoords(null);
    } catch (e) { toast.error('Error submitting rating'); }
  };

  // --- Render Sections ---

  if (loading) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-[#75C058] border-t-transparent rounded-full animate-spin" /></div>;

  const getBottomPadding = () => {
    switch (step) {
      case 'idle': return 150;
      case 'destination': return 350; // Approximated sheet height
      case 'offer': return 350;
      case 'searching': return 400;
      case 'booked':
      case 'in-ride': return 400;
      default: return 50;
    }
  };

  return (
    <div className="h-screen w-full relative bg-[#F2F2F2] overflow-hidden">

      {/* 1. Full Screen Map (Always Visible) */}
      <div className="absolute inset-0 z-0">
        <Map
          pickup={pickupCoords}
          dropoff={dropoffCoords}
          driverLocation={driver?.location}
          onRouteFound={handleRouteFound}
          bottomPadding={step === 'idle' ? 100 : 400}
          heatmapData={mockDemandLocations}
        />

        <button
          onClick={() => setIsSidebarOpen(true)}
          className="absolute top-4 left-4 z-10 bg-white p-3 rounded-full shadow-lg hover:bg-zinc-50 active:scale-95 transition-all"
        >
          <Menu className="w-6 h-6 text-black" />
        </button>
      </div>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onReferralClick={() => { setIsSidebarOpen(false); setShowReferralModal(true); }}
        onCouponsClick={() => { setIsSidebarOpen(false); setShowCouponsModal(true); }}
      />

      {/* 2. Persistent "Where to?" Bar (Idle State) */}
      {step === 'idle' && (
        <div className="absolute bottom-10 left-4 right-4 z-40 space-y-4">
          {/* Campaign Banner */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-zinc-900 rounded-[32px] p-6 text-white relative overflow-hidden group shadow-2xl border border-white/10"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#75C058]/20 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-1000" />
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-14 h-14 bg-gradient-to-br from-[#75C058] to-[#63A348] rounded-2xl flex items-center justify-center text-white shadow-lg rotate-3 group-hover:rotate-0 transition-transform">
                <Crown className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-black tracking-tight leading-tight">Elite Travel Awaits</h3>
                <p className="text-xs font-bold text-zinc-400 mt-1">Unlock Premium Mode for exclusive fleet and priority support.</p>
              </div>
              <button
                onClick={() => {
                  document.documentElement.setAttribute('data-theme', 'premium');
                  localStorage.setItem('ride-deck-theme', 'premium');
                  toast.success('Premium Mode Activated!');
                }}
                className="bg-white text-black px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-90 transition-all"
              >
                Go Elite
              </button>
            </div>
          </motion.div>

          <button
            onClick={() => { setStep('destination'); setActiveInput('pickup'); }}
            className="w-full bg-white rounded-[32px] p-6 shadow-2xl border border-zinc-100 flex items-center gap-5 group hover:border-[#75C058]/30 transition-all"
          >
            <div className="w-12 h-12 bg-[#75C058]/20 rounded-2xl flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[#75C058]" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-xl font-black text-[#1D1D1D] tracking-tight">Where to?</p>
              <p className="text-sm text-zinc-400 font-medium">Set your destination</p>
            </div>
            <ChevronRight className="w-6 h-6 text-zinc-300" />
          </button>
        </div>
      )}

      {/* 3. Destination Input Sheet */}
      <BottomSheet
        isOpen={step === 'destination'}
        onClose={() => setStep('idle')}
        title={isDelivery ? "Send a Package" : "Plan your ride"}
      >
        <div className="space-y-6">
          {/* Service Toggle */}
          <div className="bg-zinc-100 p-1.5 rounded-2xl flex gap-1 mb-2">
            <button
              onClick={() => setIsDelivery(false)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all ${!isDelivery ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'}`}
            >
              <Car className="w-4 h-4" /> Ride
            </button>
            <button
              onClick={() => setIsDelivery(true)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all ${isDelivery ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'}`}
            >
              <Package className="w-4 h-4" /> Package
            </button>
          </div>

          <div className="space-y-4">
            {/* Input Fields */}
            <div className="relative">
              <div className="absolute left-[19px] top-[24px] bottom-[24px] w-[2px] bg-zinc-200 z-0" />
              <div className="space-y-3 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-[#75C058] rounded-full ring-4 ring-white" />
                  <input
                    autoFocus
                    value={pickup}
                    onChange={(e) => { setPickup(e.target.value); fetchSuggestions(e.target.value); setActiveInput('pickup'); }}
                    placeholder="Pickup location"
                    className="flex-1 indrive-input py-3 text-base"
                  />
                </div>

                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Route Planning</p>
                  <button
                    onClick={() => setShowReserve(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:bg-zinc-200 transition-all"
                  >
                    <Clock className="w-3 h-3" /> Schedule for Later
                  </button>
                </div>

                {/* Stops */}
                {stops.map((stop, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-blue-400 rounded-sm ring-4 ring-white" />
                    <div className="flex-1 flex gap-2">
                      <input
                        value={stop.address}
                        onChange={(e) => {
                          const newStops = [...stops];
                          newStops[index] = { ...newStops[index], address: e.target.value };
                          setStops(newStops);
                          fetchSuggestions(e.target.value);
                          setActiveInput(`stop-${index}`);
                        }}
                        placeholder="Add stop"
                        className="flex-1 indrive-input py-3 text-base"
                      />
                      <button onClick={() => setStops(stops.filter((_, i) => i !== index))} className="p-2 text-zinc-400">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-3 relative">
                  <div className="w-3 h-3 bg-rose-500 rounded-sm ring-4 ring-white" />
                  <input
                    value={dropoff}
                    onChange={(e) => { setDropoff(e.target.value); fetchSuggestions(e.target.value); setActiveInput('dropoff'); }}
                    placeholder="Where to?"
                    className="flex-1 indrive-input py-3 text-base"
                  />
                  <button
                    onClick={() => setStops([...stops, { address: '', coords: null }])}
                    className="p-3 bg-[#75C058]/10 text-[#75C058] rounded-xl hover:bg-[#75C058]/20 transition-all"
                    title="Add Stop"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Saved Places */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
              {user?.savedPlaces?.length > 0 ? (
                user.savedPlaces.map((place, idx) => (
                  <button
                    key={place._id || idx}
                    onClick={() => {
                      setDropoff(place.address);
                      setDropoffCoords([place.lat, place.lng]);
                      setActiveInput(null);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full whitespace-nowrap group hover:bg-black hover:text-white transition-all"
                  >
                    <div className={`p-1 rounded-full ${place.icon === 'home' ? 'bg-blue-100' : place.icon === 'work' ? 'bg-orange-100' : 'bg-zinc-200'}`}>
                      <MapPin className="w-3 h-3 group-hover:text-black" />
                    </div>
                    <span className="text-sm font-bold">{place.name}</span>
                  </button>
                ))
              ) : (
                <>
                  <button onClick={() => { setDropoff('Home'); setDropoffCoords([28.6139, 77.2090]); setActiveInput(null); }} className="flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full whitespace-nowrap">
                    <div className="p-1 bg-blue-100 rounded-full"><MapPin className="w-3 h-3 text-blue-600" /></div>
                    <span className="text-sm font-bold text-[#1D1D1D]">Home</span>
                  </button>
                  <button onClick={() => { setDropoff('Work'); setDropoffCoords([28.5355, 77.3910]); setActiveInput(null); }} className="flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full whitespace-nowrap">
                    <div className="p-1 bg-orange-100 rounded-full"><MapPin className="w-3 h-3 text-orange-600" /></div>
                    <span className="text-sm font-bold text-[#1D1D1D]">Work</span>
                  </button>
                </>
              )}
              <button
                onClick={() => setShowSavedPlaces(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#75C058]/10 text-[#75C058] rounded-full whitespace-nowrap border border-[#75C058]/20"
              >
                <div className="p-1 bg-[#75C058] rounded-full"><Plus className="w-3 h-3 text-white" /></div>
                <span className="text-sm font-bold">Add Place</span>
              </button>
            </div>

            {/* Suggestions */}
            <div className="mt-2 space-y-2">
              {suggestions.map((loc, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectLocation(loc)}
                  className="w-full flex items-center gap-4 p-3 hover:bg-zinc-50 rounded-xl transition-all text-left"
                >
                  <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#1D1D1D] line-clamp-1">{loc.display_name.split(',')[0]}</p>
                    <p className="text-xs text-[#8E8E8E] line-clamp-1">{loc.display_name}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Courier Details (Visible only when isDelivery is true) */}
            <AnimatePresence>
              {isDelivery && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-4 pt-4 border-t border-zinc-100 overflow-hidden"
                >
                  <div className="flex items-center gap-2 text-black font-black text-sm mb-2">
                    <Box className="w-4 h-4 text-[#75C058]" /> Package Information
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Receiver Name</label>
                      <input
                        value={receiverName}
                        onChange={e => setReceiverName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full indrive-input py-3 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Receiver Phone</label>
                      <input
                        value={receiverPhone}
                        onChange={e => setReceiverPhone(e.target.value)}
                        placeholder="+91 XXXXX"
                        className="w-full indrive-input py-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Package Type & Weight</label>
                    <div className="flex gap-2">
                      <select
                        value={packageType}
                        onChange={e => setPackageType(e.target.value)}
                        className="flex-1 indrive-input py-3 text-sm appearance-none bg-white"
                      >
                        <option>Document</option>
                        <option>Food</option>
                        <option>Clothes</option>
                        <option>Electronics</option>
                        <option>Other</option>
                      </select>
                      <input
                        value={packageWeight}
                        onChange={e => setPackageWeight(e.target.value)}
                        placeholder="Weight (kg)"
                        className="w-32 indrive-input py-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Size Recommendation</label>
                    <div className="flex gap-2">
                      {['small', 'medium', 'large'].map(size => (
                        <button
                          key={size}
                          onClick={() => setPackageSize(size)}
                          className={`flex-1 py-3 rounded-xl text-xs font-black capitalize transition-all border-2 ${packageSize === size ? 'border-[#75C058] bg-[#75C058]/5 text-black' : 'border-zinc-100 text-zinc-400 hover:border-zinc-200'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => {
                if (!pickupCoords || !dropoffCoords) {
                  toast.error('Please select locations from the list');
                  return;
                }
                if (isDelivery && (!receiverName || !receiverPhone)) {
                  toast.error('Please enter receiver details');
                  return;
                }
                if (estimates) {
                  setStep('offer');
                } else {
                  toast('Calculating route...', { icon: '⏳' });
                }
              }}
              className={`w-full py-5 rounded-2xl font-black text-xl transition-all shadow-xl ${(!pickupCoords || !dropoffCoords) ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' : 'bg-black text-white hover:bg-zinc-800 shadow-black/10'}`}
            >
              {isDelivery ? 'Request Delivery' : 'Next'}
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* 4. Offer Creation Sheet */}
      <BottomSheet
        isOpen={step === 'offer'}
        onClose={() => setStep('destination')}
        title="Offer your fare"
      >
        <div className="space-y-6">
          {/* Vehicle Selection Scroller */}
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {[
              { id: 'bike', name: 'Bike', Icon: Bike, price: estimates?.bike },
              { id: 'auto', name: 'Auto', Icon: Truck, price: estimates?.auto },
              { id: 'go', name: 'Go', Icon: Car, price: estimates?.go },
              { id: 'premier', name: 'Premier', Icon: Crown, price: estimates?.premier },
              { id: 'xl', name: 'XL', Icon: Car, price: estimates?.xl },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setSelectedVehicle(v.id);
                  if (v.price) setOfferAmount(v.price);
                }}
                className={`flex-shrink-0 w-24 p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${selectedVehicle === v.id ? 'border-[#75C058] bg-[#75C058]/5 shadow-lg shadow-[#75C058]/10' : 'border-zinc-100 bg-white hover:border-zinc-200'}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedVehicle === v.id ? 'bg-[#75C058] text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                  {v.id === 'premier' ? <Crown className="w-6 h-6" /> : v.id === 'auto' ? <Truck className="w-6 h-6" /> : v.id === 'bike' ? <Bike className="w-6 h-6" /> : <Car className="w-6 h-6" />}
                </div>
                <div className="text-center">
                  <p className={`text-[10px] font-black uppercase ${selectedVehicle === v.id ? 'text-[#75C058]' : 'text-zinc-400'}`}>{v.name}</p>
                  <p className="text-sm font-black text-black">₹{v.price || '--'}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between bg-[#F2F2F2] p-4 rounded-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1 bg-[#75C058] text-white text-[8px] font-black uppercase tracking-tighter rounded-bl-lg">Fair Price</div>
            <div>
              <p className="text-xs text-[#8E8E8E] font-bold uppercase mb-1">Recommended</p>
              <p className="text-sm font-medium">₹{estimates?.go || '--'} - ₹{estimates?.premier || '--'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#8E8E8E] font-bold uppercase mb-1">Distance</p>
              <p className="text-sm font-medium">{distance ? distance.toFixed(1) : '--'} km</p>
            </div>
          </div>

          {estimates?.meta?.surgeMultiplier > 1 && (
            <div className="flex items-center gap-2 bg-purple-100 p-3 rounded-xl text-purple-700">
              <Banknote className="w-5 h-5" />
              <div className="text-xs">
                <p className="font-bold">Demand is high</p>
                <p>Fares are slightly higher than usual.</p>
              </div>
            </div>
          )}

          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-[#1D1D1D]">₹</span>
              <input
                type="number"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                className="w-full bg-white border-2 border-[#E0E0E0] rounded-2xl py-4 pl-12 pr-4 text-3xl font-bold text-[#1D1D1D] focus:border-[#75C058] outline-none transition-colors"
                placeholder="150"
              />
            </div>

            <div className="relative w-1/3">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="PROMO"
                className="w-full bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl py-5 px-4 text-center text-xs font-black tracking-widest text-zinc-500 focus:border-[#75C058] focus:text-[#75C058] outline-none transition-all uppercase"
              />
              {discount > 0 && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#75C058] text-white rounded-full flex items-center justify-center text-[10px] font-black shadow-lg">
                  <Ticket className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'AC', name: 'AC Ride', Icon: Snowflake },
              { id: 'Quiet', name: 'Quiet Trip', Icon: Music },
              { id: 'Help', name: 'Need Help', Icon: Info },
              { id: 'Insurance', name: 'Trip Insurance', Icon: Shield },
            ].map(pref => (
              <button
                key={pref.id}
                onClick={() => togglePreference(pref.id)}
                className={`p-4 border-2 rounded-2xl flex items-center gap-3 transition-all ${selectedPreferences.includes(pref.id) ? 'border-[#75C058] bg-[#75C058]/5 text-black shadow-sm' : 'border-zinc-100 bg-white text-zinc-400 hover:border-zinc-200'}`}
              >
                <div className={`p-2 rounded-xl ${selectedPreferences.includes(pref.id) ? 'bg-[#75C058] text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                  <pref.Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-black">{pref.name}</span>
              </button>
            ))}
          </div>

          <button
            onClick={handleRequestRide}
            className="w-full bg-[#75C058] text-white py-5 rounded-[20px] text-xl font-black hover:bg-[#63A348] hover:shadow-lg hover:shadow-[#75C058]/30 active:scale-95 transition-all shadow-md"
          >
            Find a Driver
          </button>
        </div>
      </BottomSheet>

      {/* 5. Negotation Feed (Searching) */}
      <BottomSheet
        isOpen={step === 'searching'}
        onClose={() => { }} // Can't close easily, must cancel
        title="Finding drivers..."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#75C058] rounded-full animate-ping" />
              <span className="text-sm font-medium text-[#75C058]">Scanning nearby...</span>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleBoostFare(10)}
                className="px-4 py-2 bg-[#75C058] text-white text-sm font-black rounded-xl shadow-lg shadow-[#75C058]/20 transition-all"
              >
                + ₹10 Boost
              </motion.button>
              <button onClick={handleCancelRide} className="px-4 py-2 text-sm font-bold text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">Cancel</button>
            </div>
          </div>

          <div className="space-y-3 max-h-[40vh] overflow-y-auto no-scrollbar">
            {(isBooking || !currentRide || currentRide?.offers?.length === 0) && (
              <div className="text-center py-16 text-[#8E8E8E] space-y-6">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-[#75C058]/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-[#75C058] rounded-full border-t-transparent animate-spin" />
                  <div className="absolute inset-4 bg-[#75C058]/10 rounded-full animate-pulse-slow" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-black text-black">
                    {isBooking ? 'Registering Request...' : 'Scanning for Drivers'}
                  </p>
                  <p className="text-sm font-medium">Your offer: <span className="text-[#75C058]">₹{currentRide?.fare || offerAmount}</span></p>
                </div>
              </div>
            )}

            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 px-1 snap-x">
              {currentRide?.offers?.sort((a, b) => a.amount - b.amount).map((offer, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex-shrink-0 w-[85%] snap-center indrive-card flex flex-col gap-4 !p-5 border-2 border-zinc-50 shadow-xl relative"
                >
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black">
                    <Clock className="w-3 h-3" /> 29s
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-zinc-100 rounded-2xl flex items-center justify-center border border-zinc-200">
                      <User className="w-8 h-8 text-zinc-400" />
                    </div>
                    <div>
                      <h4 className="font-black text-black text-lg">{offer.driverName}</h4>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#FFC043] text-black text-[10px] font-black rounded-md">
                          <Star className="w-3 h-3 fill-black" />
                          {offer.rating || '5.0'}
                        </div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{offer.vehicleType || 'Sedan'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-2 border-y border-zinc-50">
                    <div>
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Arrival</p>
                      <p className="text-sm font-black text-black">~{offer.eta || 5} mins</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Driver Offer</p>
                      <p className="text-2xl font-black text-[#75C058]">₹{offer.amount}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setActiveCounterId(offer.driverId)} className="flex-1 py-4 bg-zinc-100 text-black rounded-2xl font-black text-sm hover:bg-zinc-200 transition-all">Counter</button>
                    <button
                      onClick={() => handleAcceptOffer(offer.driverId, offer.amount)}
                      className="flex-1 py-4 bg-[#75C058] text-white rounded-2xl font-black text-sm shadow-lg shadow-[#75C058]/20 hover:scale-[1.02] active:scale-95 transition-all text-center"
                    >
                      Accept
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </BottomSheet>

      {/* 6. Active Ride Status */}
      {
        (step === 'booked' || step === 'in-ride') && (
          <BottomSheet isOpen={true} title={currentRide?.status === 'arrived' ? 'Your driver is here' : step === 'booked' ? 'Driver is coming' : 'Enjoy your ride'}>
            <div className="space-y-6">
              {currentRide?.status === 'arrived' && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-black text-white p-8 rounded-[32px] text-center space-y-4 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#75C058]/20 rounded-full blur-3xl" />
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-[#75C058]">Verification Code</p>
                  <h2 className="text-7xl font-black tracking-tighter">{currentRide?.otp}</h2>
                  <p className="text-zinc-400 font-medium text-sm">Share this OTP with your driver to start the trip</p>
                </motion.div>
              )}

              <div className="flex items-center gap-4 bg-zinc-50 p-4 rounded-3xl border border-zinc-100">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <User className="w-8 h-8 text-black" />
                </div>
                <div className="flex-1">
                  <h3 className="font-black text-lg text-black">{currentRide?.driverId?.name || 'Your Driver'}</h3>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                    {currentRide?.driverId?.vehicleNumber || 'KA 01 AB 1234'} • Grey Sedan
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-black/10">
                    <Phone className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setShowChat(true)}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95 shadow-sm border ${showChat ? 'bg-[#75C058] text-white border-[#75C058]' : 'bg-white text-black border-zinc-200'}`}
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </div>
              </div>
              ...
              {/* 7. Chat BottomSheet */}
              <BottomSheet
                isOpen={showChat}
                onClose={() => setShowChat(false)}
                title={`Chat with ${currentRide?.driverId?.name || 'Driver'}`}
              >
                <div className="flex flex-col h-[50vh]">
                  <div className="flex-1 overflow-y-auto space-y-4 p-2 no-scrollbar">
                    {messages.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="bg-zinc-100 rounded-2xl p-6 inline-block mb-4">
                          <MessageSquare className="w-8 h-8 text-zinc-300" />
                        </div>
                        <p className="text-zinc-400 text-sm font-bold">No messages yet. Say hi!</p>
                      </div>
                    ) : (
                      messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.senderId === user?._id ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium ${msg.senderId === user?._id ? 'bg-[#75C058] text-white' : 'bg-zinc-100 text-black'}`}>
                            {msg.text}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Quick Replies */}
                  <div className="flex gap-2 overflow-x-auto no-scrollbar p-4 bg-zinc-50 border-t border-zinc-100">
                    {['I am here', 'OK, thanks!', 'See you!', 'Wait 2 mins'].map(q => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="px-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs font-bold whitespace-nowrap hover:border-[#75C058] transition-all"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-zinc-100 flex gap-2">
                    <input
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && sendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 outline-none focus:border-[#75C058] transition-all"
                    />
                    <button
                      onClick={sendMessage}
                      className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center active:scale-90 transition-all"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </BottomSheet>

              <div className="flex items-center justify-between px-2">
                <div>
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Trip Fare</p>
                  <p className="text-2xl font-black text-[#75C058] tracking-tighter">₹{currentRide?.fare}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Payment</p>
                  <p className="text-sm font-black text-black capitalize flex items-center gap-2 justify-end">
                    <CreditCard className="w-4 h-4 text-zinc-400" />
                    {currentRide?.paymentMethod || 'Cash'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowSplitFareModal(true)}
                  className="p-4 bg-zinc-50 border border-zinc-100 rounded-3xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:bg-white transition-all shadow-sm"
                >
                  <Users className="w-4 h-4" /> Split Fare
                </button>
                <button
                  onClick={() => toast.success('Tracking Link shared!')}
                  className="p-4 bg-zinc-50 border border-zinc-100 rounded-3xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:bg-white transition-all shadow-sm"
                >
                  <Share2 className="w-4 h-4" /> Share Status
                </button>
              </div>

              {currentRide?.status === 'arrived' ? (
                <div className="bg-[#FFC043]/10 border border-[#FFC043]/30 p-6 rounded-[32px] text-center space-y-4">
                  <p className="text-[10px] font-black text-[#FFC043] uppercase tracking-[0.2em]">Safety PIN Required</p>
                  <p className="text-sm font-bold text-zinc-600">Share this with your driver to start the trip</p>
                  <div className="flex justify-center gap-3">
                    {currentRide?.otp?.split('').map((digit, i) => (
                      <div key={i} className="w-14 h-16 bg-white rounded-2xl border-2 border-[#FFC043] flex items-center justify-center text-3xl font-black text-black shadow-lg shadow-[#FFC043]/10">
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>
              ) : currentRide?.status !== 'started' && currentRide?.status !== 'completed' && (
                <div className="bg-[#75C058]/5 border border-[#75C058]/10 p-4 rounded-2xl flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#75C058] text-white rounded-xl flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-black">Arriving in approx. 5 mins</p>
                    <p className="text-xs font-bold text-zinc-400">Driver is heading to your pick up point</p>
                  </div>
                </div>
              )}

              <div className="pt-2">
                <SafetyShield rideDetails={currentRide} userType="rider" />
              </div>

              <button
                onClick={handleCancelRide}
                className="w-full py-4 text-zinc-400 font-bold hover:text-rose-500 transition-colors text-sm"
              >
                Cancel Trip
              </button>
            </div>
          </BottomSheet>
        )
      }

      {/* Schedule Ride Modal */}
      <Modal isOpen={showReserve} onClose={() => setShowReserve(false)} title="Schedule a Ride">
        <div className="space-y-4 p-4">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Date</label>
            <input type="date" value={reserveDate} onChange={e => setReserveDate(e.target.value)} className="w-full p-3 bg-zinc-100 rounded-xl outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Time</label>
            <input type="time" value={reserveTime} onChange={e => setReserveTime(e.target.value)} className="w-full p-3 bg-zinc-100 rounded-xl outline-none" />
          </div>
          <button
            onClick={async () => {
              if (!reserveDate || !reserveTime) return toast.error('Select date and time');

              const scheduledDateTime = new Date(`${reserveDate}T${reserveTime}`);
              if (scheduledDateTime < new Date()) return toast.error('Time must be in the future');

              try {
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/rides/schedule`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                  },
                  body: JSON.stringify({
                    pickup,
                    dropoff,
                    fare: parseInt(offerAmount) || 150, // Fallback if not set
                    pickupCoords: { lat: pickupCoords?.[0], lng: pickupCoords?.[1] },
                    dropoffCoords: { lat: dropoffCoords?.[0], lng: dropoffCoords?.[1] },
                    vehicleType: 'go',
                    scheduledTime: scheduledDateTime.toISOString()
                  })
                });

                if (response.ok) {
                  toast.success(`Ride scheduled for ${reserveDate} at ${reserveTime}`);
                  setShowReserve(false);
                  setStep('idle');
                  setPickup('');
                  setDropoff('');
                  // Maybe redirect to a "My Rides" page?
                } else {
                  toast.error('Failed to schedule ride');
                }
              } catch (error) {
                toast.error('Error scheduling ride');
              }
            }}
            className="w-full indrive-btn"
          >
            Confirm Schedule
          </button>
        </div>
      </Modal>

      {/* Coupons Modal */}
      <Modal isOpen={showCouponsModal} onClose={() => setShowCouponsModal(false)} title="Coupons & Vouchers">
        <div className="p-8 space-y-6">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 rounded-[32px] text-white flex items-center justify-between shadow-lg">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">New User Offer</p>
              <h4 className="text-2xl font-black">₹50 OFF</h4>
              <p className="text-xs font-bold opacity-60">Valid on first 3 rides</p>
            </div>
            <button
              onClick={() => { setCouponCode('IND50'); setShowCouponsModal(false); toast.success('Coupon Applied!'); }}
              className="bg-white text-emerald-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest"
            >
              Apply
            </button>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-2">Available Offers</p>
            <div className="bg-zinc-50 border border-zinc-100 p-6 rounded-[32px] opacity-60">
              <h4 className="font-black text-black">WEEKEND20</h4>
              <p className="text-xs text-zinc-500 font-bold">Get 20% off on weekend trips. (Expires soon)</p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Split Fare Modal */}
      <Modal isOpen={showSplitFareModal} onClose={() => setShowSplitFareModal(false)} title="Split Fare">
        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <h4 className="text-4xl font-black text-[#75C058]">₹{(currentRide?.fare / 2).toFixed(0)}</h4>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Share per person (2 people)</p>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Invite Friends</p>
            <div className="bg-zinc-50 p-4 rounded-3xl border border-zinc-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 border border-zinc-100 italic font-black">?</div>
              <div className="flex-1">
                <p className="font-bold text-black text-sm">Select from contacts</p>
                <p className="text-[10px] text-zinc-400 font-medium">Split the fare instantly with friends</p>
              </div>
              <button className="bg-[#75C058] text-white p-2 rounded-xl"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          <button
            onClick={() => { toast.success('Invite sent to Murali!'); setShowSplitFareModal(false); }}
            className="w-full indrive-btn"
          >
            Send Split Requests
          </button>
        </div>
      </Modal>

      {/* Referral Modal */}
      <Modal isOpen={showReferralModal} onClose={() => setShowReferralModal(false)} title="Refer & Earn">
        <div className="p-8 text-center space-y-6">
          <div className="w-24 h-24 bg-[#75C058]/10 rounded-full flex items-center justify-center mx-auto">
            <Gift className="w-12 h-12 text-[#75C058]" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-black mb-2">Invite Friends, Get ₹500</h3>
            <p className="text-zinc-500 font-bold">You both get ₹500 in ride credits when your friend completes their first trip.</p>
          </div>
          <div className="bg-zinc-50 p-6 rounded-[32px] border-2 border-dashed border-zinc-200">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Your Referral Code</p>
            <p className="text-4xl font-black text-[#75C058] tracking-tighter">RIDEDECK500</p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText('RIDEDECK500');
              toast.success('Code Copied!');
            }}
            className="w-full indrive-btn"
          >
            Share with Friends
          </button>
        </div>
      </Modal>

      {/* Rating Modal */}
      <Modal isOpen={showRatingModal} onClose={() => { }} title={currentRide?.isDelivery ? "Delivery Completed!" : "Rate your trip"}>
        <div className="p-6 text-center space-y-6">
          {/* Receipt Summary */}
          <div className="bg-zinc-50 rounded-[32px] p-6 space-y-4 border border-zinc-100">
            <div className="flex justify-between items-center text-xs font-black text-zinc-400 uppercase tracking-widest px-2">
              <span>Receipt Summary</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>

            <div className="flex justify-between items-end px-2">
              <div className="text-left">
                <p className="text-[10px] font-bold text-zinc-400">Total Distance</p>
                <p className="text-xl font-black text-black">{(currentRide?.distance || distance || 0).toFixed(1)} km</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-zinc-400 text-right">Final Fare</p>
                <p className="text-4xl font-black text-[#75C058]">₹{currentRide?.fare || offerAmount}</p>
              </div>
            </div>

            <div className="h-[1px] bg-zinc-200/50 mx-2" />

            <div className="px-2 space-y-1">
              <div className="flex justify-between text-xs font-bold text-zinc-500">
                <span>Base Fare</span>
                <span>₹{Math.round((currentRide?.fare || offerAmount) * 0.8)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-xs font-black text-[#75C058]">
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-black text-xl text-black">{currentRide?.isDelivery ? "How was the delivery?" : "Tell us about your ride"}</h3>
            <p className="text-sm text-zinc-400 font-medium">Your feedback helps {currentRide?.driverId?.name || 'the driver'} improve.</p>
          </div>

          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} onClick={() => setRating(s)} className="transition-transform hover:scale-110">
                <Star className={`w-10 h-10 ${rating >= s ? 'fill-[#FFC043] text-[#FFC043]' : 'text-zinc-300'}`} />
              </button>
            ))}
          </div>
          <textarea
            value={review}
            onChange={e => setReview(e.target.value)}
            placeholder="How was your ride?"
            className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-[28px] outline-none focus:ring-4 ring-[#75C058]/10 transition-all font-bold placeholder:text-zinc-300"
            rows={4}
          />
          <button onClick={handleSubmitRating} className="w-full bg-black text-white py-5 rounded-[28px] text-xl font-black shadow-2xl shadow-black/20 hover:scale-[1.02] active:scale-95 transition-all">
            Submit Feedback
          </button>
        </div>
      </Modal>

      {/* 8. Manage Saved Places BottomSheet */}
      <BottomSheet isOpen={showSavedPlaces} onClose={() => setShowSavedPlaces(false)} title="Saved Places">
        <div className="space-y-8 pb-10">
          <div className="bg-zinc-50 p-6 rounded-[32px] border border-zinc-100 space-y-4">
            <div className="flex gap-2">
              <button onClick={() => setNewPlace({ ...newPlace, icon: 'home' })} className={`p-3 rounded-xl border-2 transition-all ${newPlace.icon === 'home' ? 'bg-black text-white border-black' : 'bg-white border-zinc-100 text-zinc-400'}`}><MapPin className="w-5 h-5" /></button>
              <button onClick={() => setNewPlace({ ...newPlace, icon: 'work' })} className={`p-3 rounded-xl border-2 transition-all ${newPlace.icon === 'work' ? 'bg-black text-white border-black' : 'bg-white border-zinc-100 text-zinc-400'}`}><Briefcase className="w-5 h-5" /></button>
              <button onClick={() => setNewPlace({ ...newPlace, icon: 'heart' })} className={`p-3 rounded-xl border-2 transition-all ${newPlace.icon === 'heart' ? 'bg-black text-white border-black' : 'bg-white border-zinc-100 text-zinc-400'}`}><Heart className="w-5 h-5" /></button>
            </div>
            <input
              placeholder="Place Name (e.g. Home, Gym)"
              value={newPlace.name}
              onChange={e => setNewPlace({ ...newPlace, name: e.target.value })}
              className="w-full indrive-input"
            />
            <input
              placeholder="Address"
              value={newPlace.address}
              onChange={e => {
                setNewPlace({ ...newPlace, address: e.target.value });
                // In a real app, this would trigger location search
              }}
              className="w-full indrive-input"
            />
            <button
              onClick={handleAddSavedPlace}
              className="w-full bg-[#75C058] text-white py-4 rounded-2xl font-black shadow-xl shadow-[#75C058]/20"
            >
              Save New Place
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-4">Existing Places</p>
            {user?.savedPlaces?.length === 0 ? (
              <p className="text-center py-10 text-zinc-400 font-bold">No saved places yet.</p>
            ) : (
              user?.savedPlaces?.map(place => (
                <div key={place._id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-900 border border-zinc-100">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-black">{place.name}</p>
                      <p className="text-xs text-zinc-400 font-medium truncate max-w-[200px]">{place.address}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteSavedPlace(place._id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </BottomSheet>

      {/* 9. Safety Hub Sheet */}
      {/* ... SafetyShield handles its own modal internally ... */}
    </div >
  );
};

export default RiderDashboard;
