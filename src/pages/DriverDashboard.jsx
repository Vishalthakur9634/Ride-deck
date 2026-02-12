import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car, MapPin, Navigation, Star, Clock, CheckCircle, Shield, Banknote, Power,
  AlertCircle, Calendar, Zap, Crown, MessageSquare, Send, X, TrendingUp,
  ShieldCheck, ChevronRight, Phone, User, LogOut, AlertTriangle, Menu, Gift
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Map from '../components/Map';
import Modal from '../components/Modal';
import BottomSheet from '../components/BottomSheet';
import Sidebar from '../components/Sidebar';
import SafetyShield from '../components/SafetyShield';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const DriverDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const { socket, isOnline, setIsOnline } = useSocket();
  const navigate = useNavigate();

  // State
  const [availableRides, setAvailableRides] = useState([]);
  const [currentRide, setCurrentRide] = useState(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingActiveRide, setFetchingActiveRide] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modals & Sheets
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showCounterModal, setShowCounterModal] = useState(false);
  const [showEarningsSummary, setShowEarningsSummary] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedRideForCounter, setSelectedRideForCounter] = useState(null);
  const [counterOfferAmount, setCounterOfferAmount] = useState('');

  // Stats & Visuals
  const [stats, setStats] = useState({ todayEarnings: 0, totalRides: 0, walletBalance: 0 });
  const [heatmapData] = useState([
    { lat: 28.6139, lng: 77.2090, radius: 2000, color: '#FF1F1F' }, // CP - Red (High Demand)
    { lat: 28.5355, lng: 77.3910, radius: 1500, color: '#FF7A00' }, // Noida - Orange
    { lat: 28.4595, lng: 77.0266, radius: 1800, color: '#75C058' }, // Gurgaon - Green
  ]);

  // Messaging & Preferences
  const [messages, setMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = async (textOverride = null) => {
    const textToSend = textOverride || newMessage;
    if (!currentRide || !textToSend.trim()) return;
    try {
      const response = await fetch(`${API_URL}/api/rides/${currentRide._id}/message`, {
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

  // --- Logic Hooks (Preserved) ---
  const lastFetchToken = useRef(null);
  const lastActiveRideToken = useRef(null);

  useEffect(() => {
    if (user) setIsOnline(!!user.isOnline);
  }, [user?.isOnline]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.token || lastFetchToken.current === user.token) return;
      lastFetchToken.current = user.token;
      try {
        const response = await fetch(`${API_URL}/api/driver/stats`, {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        if (response.ok) setStats(await response.json());
      } catch (error) { console.error(error); }
    };
    fetchStats();
  }, [user?.token]);

  useEffect(() => {
    const fetchActiveRide = async () => {
      if (!user?.token || lastActiveRideToken.current === user.token) return;
      lastActiveRideToken.current = user.token;
      setFetchingActiveRide(true);
      try {
        const res = await fetch(`${API_URL}/api/rides/my-ride`, {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        const data = await res.json();
        if (data) setCurrentRide(data);
      } catch (error) { console.error(error); }
      finally { setFetchingActiveRide(false); }
    };
    fetchActiveRide();
  }, [user?.token, API_URL]);

  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
          setCurrentLocation(newLocation);
          if (isOnline && socket) {
            socket.emit('update-location', {
              rideId: currentRide?._id || null,
              location: newLocation,
              driverId: user._id
            });
          }
        },
        (error) => console.error('Error getting location:', error),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [currentRide, socket, user?._id]);

  useEffect(() => {
    if (!socket) return;
    socket.on('newRideRequest', (ride) => {
      setAvailableRides(prev => [ride, ...prev]);
      toast('New ride request nearby!', { icon: '🚗' });
    });
    socket.on('rideStatusUpdate', (ride) => {
      if (ride.status === 'cancelled') {
        setCurrentRide(null);
        setOtp('');
        toast.error('Rider cancelled the trip');
      }
      // The instruction's rideStatusUpdate logic seems to be for a different component or state management.
      // Keeping the existing one as it aligns with currentRide state.
    });

    socket.on('riderCounter', (data) => {
      // data: { rideId, amount, message }
      // Assuming riderCounter is for a ride in availableRides that the driver has not yet accepted
      setAvailableRides(prev => prev.map(ride =>
        ride._id === data.rideId ? { ...ride, fare: data.amount, counterOffer: data.amount } : ride
      ));
      toast((t) => (
        <div className="flex flex-col gap-2">
          <span className="font-bold">Rider countered: ₹{data.amount}</span>
          <div className="flex gap-2">
            <button
              onClick={() => { handleAcceptRide(data.rideId); toast.dismiss(t.id); }} // Re-using handleAcceptRide
              className="px-3 py-1 bg-green-500 text-white text-xs rounded-lg"
            >
              Accept (₹{data.amount})
            </button>
            <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1 bg-gray-200 text-xs rounded-lg">Ignore</button>
          </div>
        </div>
      ), { duration: 8000, icon: '💬' });
    });

    // Also listen for fare boosts (global update)
    socket.on('rideUpdate', (data) => {
      if (data.type === 'fare_boost' && currentRide && currentRide._id === data.rideId) {
        setCurrentRide(prev => ({ ...prev, fare: data.newFare }));
        toast.success(`Fare boosted to ₹${data.newFare}!`);
      } else if (data.type === 'fare_boost') {
        // If it's a fare boost for an available ride, update it in the list
        setAvailableRides(prev => prev.map(ride =>
          ride._id === data.rideId ? { ...ride, fare: data.newFare } : ride
        ));
        toast.success(`Fare boosted for a ride request to ₹${data.newFare}!`);
      }
    });

    socket.on('newMessage', (data) => {
      if (currentRide && currentRide._id === data.rideId) {
        setMessages(prev => [...prev, data.message]);
        if (!showChat) toast(`New message: ${data.message.text}`, { icon: '💬' });
      }
    });

    return () => {
      socket.off('newRideRequest');
      socket.off('rideStatusUpdate');
      socket.off('riderCounter');
      socket.off('rideUpdate');
      socket.off('newMessage');
    };
  }, [socket, currentRide, availableRides, showChat]);

  // --- Handlers ---
  const handleToggleOnline = async () => {
    if (user.kycStatus !== 'verified') return toast.error('Complete KYC to go online');
    try {
      const response = await fetch(`${API_URL}/api/driver/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ isOnline: !isOnline, lat: currentLocation?.lat, lng: currentLocation?.lng })
      });
      const data = await response.json();
      if (data.success) {
        setIsOnline(data.isOnline);
        if (data.isOnline) {
          socket.emit('driver-online', user._id);
          toast.success('You are Online');
        } else toast.success('You are Offline');
      } else {
        if (data.message?.includes('Subscription')) setShowSubscriptionModal(true);
        else toast.error(data.message);
      }
    } catch (e) { toast.error('Status update failed'); }
  };

  const handleAcceptCounter = async (rideId, amount) => {
    try {
      // Driver "Accepts" counter by essentially making an offer at that price
      await fetch(`${API_URL}/api/rides/offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId, amount, eta: 5 }) // Default 5 min ETA for quick accept
      });
      toast.success(`Accepted Rider's offer of ₹${amount}`);
      // Assuming after accepting a counter, the ride is effectively accepted and removed from available
      setAvailableRides(prev => prev.filter(r => r._id !== rideId));
      // Optionally, fetch the ride to set as currentRide if the backend immediately processes it as accepted
      // For now, just toast and remove from available.
    } catch (e) {
      toast.error('Error accepting counter');
    }
  };

  const handleAcceptRide = async (rideId) => {
    setLoading(true);
    setAvailableRides(prev => prev.filter(r => r._id !== rideId));
    try {
      const response = await fetch(`${API_URL}/api/rides/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId }),
      });
      const data = await response.json();
      if (response.ok) {
        setCurrentRide(data);
        toast.success('Ride accepted!');
      } else toast.error(data.message);
    } catch (e) { toast.error('Failed to accept'); }
    finally { setLoading(false); }
  };

  const handleCounterOffer = (ride) => {
    setSelectedRideForCounter(ride);
    setCounterOfferAmount(ride.fare ? Math.round(ride.fare * 1.1) : '');
    setShowCounterModal(true);
  };

  const submitCounterOffer = async () => {
    if (!selectedRideForCounter || !counterOfferAmount) return;
    try {
      await fetch(`${API_URL}/api/rides/offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId: selectedRideForCounter._id, amount: parseInt(counterOfferAmount), eta: 5 })
      });
      toast.success('Counter offer sent!');
      setShowCounterModal(false);
      setAvailableRides(prev => prev.filter(r => r._id !== selectedRideForCounter._id));
    } catch (e) { toast.error('Error sending offer'); }
  };

  const updateRideStatus = async (status) => {
    try {
      const response = await fetch(`${API_URL}/api/rides/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId: currentRide._id, status, otp }),
      });
      const data = await response.json();
      if (response.ok) {
        if (status === 'completed') {
          setCurrentRide(null);
          setOtp('');
          toast.success('Ride completed!');
        } else {
          setCurrentRide(data);
          if (status === 'arrived') toast.success('Rider notified of your arrival!');
          if (status === 'started') toast.success('Ride started!');
        }
      } else toast.error(data.message);
    } catch (e) { toast.error('Update failed'); }
  };

  const handleNavigate = () => {
    if (!currentRide) return;
    const dest = currentRide.status === 'accepted' ? currentRide.pickup : currentRide.dropoff;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`, '_blank');
  };

  // --- Render ---
  if (fetchingActiveRide) return <div className="h-screen flex items-center justify-center"><div className="loader" /></div>;

  const getBottomPadding = () => {
    if (currentRide) return 400; // Active ride sheet
    if (isOnline) return 400; // Feed sheet
    return 150; // Offline sheet
  };

  return (
    <div className="h-screen w-full relative bg-[#F2F2F2] overflow-hidden">
      {/* 1. Full Screen Map */}
      <div className="absolute inset-0 z-0">
        <Map
          center={currentLocation ? [currentLocation.lat, currentLocation.lng] : [28.6139, 77.2090]}
          pickup={currentRide?.pickup?.coordinates ? [currentRide.pickup.coordinates[1], currentRide.pickup.coordinates[0]] : null}
          dropoff={currentRide?.dropoff?.coordinates ? [currentRide.dropoff.coordinates[1], currentRide.dropoff.coordinates[0]] : null}
          driverLocation={currentLocation}
          bottomPadding={getBottomPadding()}
          markers={!currentRide ? availableRides.map(ride => ({
            position: [ride.pickup.coordinates[1], ride.pickup.coordinates[0]],
            popup: `₹${ride.fare} - ${ride.distance.toFixed(1)}km`,
            icon: 'brand',
            logo: '/delivery-box.png'
          })) : []}
          heatmapData={isOnline && !currentRide ? heatmapData : []}
        />{user.kycStatus !== 'verified' && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[40px] p-10 max-w-md w-full text-center space-y-8 shadow-2xl"
            >
              <div className="w-20 h-20 bg-[#75C058]/10 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-10 h-10 text-[#75C058]" />
              </div>
              <div className="space-y-3">
                <h3 className="text-3xl font-black text-black tracking-tight">One Last Step!</h3>
                <p className="text-zinc-500 font-medium">Verify your documents to start earning with RideDeck.</p>
              </div>
              <button
                onClick={() => navigate('/kyc')}
                className="w-full bg-[#75C058] text-white py-5 rounded-2xl text-xl font-black hover:bg-[#63A348] transition-all"
              >
                Verify Now
              </button>
            </motion.div>
          </div>
        )}

        <button
          onClick={() => setIsSidebarOpen(true)}
          className="absolute top-4 left-4 z-10 bg-white p-3 rounded-full shadow-lg hover:bg-zinc-50 transition-all border border-zinc-100"
        >
          <Menu className="w-6 h-6 text-black" />
        </button>

        {isOnline && !currentRide && (
          <div className="absolute top-4 right-4 z-10">
            <div className="glass px-4 py-3 rounded-2xl flex items-center gap-3 border border-white/50 shadow-xl">
              <div className="w-2 h-2 bg-[#75C058] rounded-full animate-pulse shadow-[0_0_10px_#75C058]" />
              <span className="text-xs font-black text-black uppercase tracking-wider">Demand Map Active</span>
            </div>
          </div>
        )}
      </div>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onReferralClick={() => { setIsSidebarOpen(false); setShowReferralModal(true); }}
      />

      {/* Online Toggle & Stats (Floating) */}
      {!currentRide && (
        <div className="absolute bottom-8 left-4 right-4 z-40 space-y-4">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={() => setShowEarningsSummary(true)}
            className="glass-dark rounded-[32px] p-6 text-white grid grid-cols-3 gap-4 border border-white/10 shadow-2xl backdrop-blur-3xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-all"
          >
            <div className="text-center">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-1 opacity-60">Today</p>
              <p className="text-xl font-black">₹{stats.todayEarnings || 0}</p>
            </div>
            <div className="text-center border-x border-white/10">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-1 opacity-60">Trips</p>
              <p className="text-xl font-black">{stats.totalRides || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-1 opacity-60">Wallet</p>
              <p className="text-xl font-black">₹{stats.walletBalance || 0}</p>
            </div>
          </motion.div>

          <motion.button
            onClick={handleToggleOnline}
            className={`w-full py-6 rounded-[32px] flex items-center justify-center gap-4 text-xl font-black shadow-2xl transition-all active:scale-95 border-b-4 ${isOnline ? 'bg-[#75C058] text-white border-[#5ea346]' : 'bg-black text-white border-zinc-800'}`}
          >
            <Power className={`w-6 h-6 ${isOnline ? 'text-white' : 'text-[#75C058]'}`} />
            {isOnline ? 'FINISH SESSION' : 'START EARNING'}
          </motion.button>
        </div>
      )}

      {/* Earnings Summary BottomSheet */}
      <BottomSheet isOpen={showEarningsSummary} onClose={() => setShowEarningsSummary(false)} title="Today's Summary">
        <div className="space-y-6 pb-10">
          <div className="glass-dark rounded-[32px] p-8 text-white grid grid-cols-1 gap-6 border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-zinc-400 uppercase tracking-widest opacity-60 mb-1">Today's Earnings</p>
                <p className="text-5xl font-black text-[#75C058]">₹{stats.todayEarnings || 0}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-[#75C058] opacity-20" />
            </div>

            <div className="h-[1px] bg-white/10" />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest opacity-60">Completed Trips</p>
                <p className="text-2xl font-black">{stats.totalRides || 0}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest opacity-60">Wallet Balance</p>
                <p className="text-2xl font-black">₹{stats.walletBalance || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button onClick={() => navigate('/wallet')} className="w-full py-5 bg-black text-white rounded-2xl font-black text-lg shadow-xl shadow-black/10">Manage Wallet</button>
            <button onClick={() => setShowEarningsSummary(false)} className="w-full py-5 bg-zinc-100 text-black rounded-2xl font-black text-lg">Close</button>
          </div>
        </div>
      </BottomSheet>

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

      {/* Chat BottomSheet */}
      <BottomSheet isOpen={showChat} onClose={() => setShowChat(false)} title={`Chat with Rider`}>
        <div className="flex flex-col h-[50vh]">
          <div className="flex-1 overflow-y-auto space-y-4 p-4 no-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.senderId === user?._id ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium ${msg.senderId === user?._id ? 'bg-[#75C058] text-white' : 'bg-zinc-100 text-black'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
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

          <div className="p-4 border-t border-zinc-100 flex gap-2">
            <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a message..." className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 outline-none" />
            <button onClick={sendMessage} className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center"><Send className="w-5 h-5" /></button>
          </div>
        </div>
      </BottomSheet>

      {/* Ride Requests Feed (Only when Online) */}
      {isOnline && !currentRide && availableRides.length > 0 && (
        <BottomSheet isOpen={true} title={`Requests (${availableRides.length})`} blocking={false}>
          <div className="space-y-4 pb-10 max-h-[40vh] overflow-y-auto">
            {availableRides.map((ride) => (
              <div key={ride._id} className="indrive-card flex flex-col gap-4 !p-6 border-2 border-zinc-50 hover:border-[#75C058]/30 transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center"><User className="text-zinc-400" /></div>
                    <div><h4 className="font-bold text-black">{ride.riderId?.name || 'Rider'}</h4><div className="flex items-center gap-1 text-xs text-zinc-400"><Star className="w-3 h-3 fill-[#FFC043] text-[#FFC043]" /><span>4.9</span></div></div>
                  </div>
                  <div className="text-right"><p className="text-2xl font-black text-[#75C058]">₹{ride.fare}</p><p className="text-xs text-zinc-400 font-bold">2.4 km away</p></div>
                </div>
                <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl">
                  <div className="flex items-start gap-3"><div className="w-2 h-2 mt-1.5 bg-[#75C058] rounded-full" /><p className="text-xs font-bold text-black line-clamp-1">{ride.pickup}</p></div>
                  <div className="flex items-start gap-3"><div className="w-2 h-2 mt-1.5 bg-rose-500 rounded-full" /><p className="text-xs font-bold text-black line-clamp-1">{ride.dropoff}</p></div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => { setSelectedRideForCounter(ride); setCounterOfferAmount(Math.round(ride.fare * 1.2)); setShowCounterModal(true); }} className="flex-1 py-4 bg-zinc-100 rounded-xl font-black text-black">Offer</button>
                  <button onClick={() => handleAcceptRide(ride._id)} className="flex-1 py-4 bg-[#75C058] text-white rounded-xl font-black shadow-lg shadow-[#75C058]/20">Accept</button>
                </div>
              </div>
            ))}
          </div>
        </BottomSheet>
      )}

      {/* Active Ride Sheet */}
      {currentRide && (
        <BottomSheet isOpen={true} title={currentRide.status === 'accepted' ? 'Heading to Pickup' : 'Ongoing Trip'} blocking={false}>
          <div className="space-y-6 pb-10">
            {/* Active Ride Details */}
            <div className="flex items-center justify-between bg-zinc-900 p-6 rounded-[32px] text-white">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center"><User className="w-8 h-8" /></div>
                <div><h4 className="text-xl font-black">{currentRide.riderId?.name || 'Rider'}</h4><p className="text-[#75C058] font-bold text-sm">4.9 ★</p></div>
              </div>
              <div className="text-right"><p className="text-3xl font-black text-[#75C058]">₹{currentRide.fare}</p><p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{currentRide.paymentMethod}</p></div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <button onClick={() => setShowChat(true)} className="flex-1 py-4 bg-zinc-100 rounded-2xl font-black flex items-center justify-center gap-2"><MessageSquare className="w-5 h-5" /> Chat</button>
                <button onClick={handleNavigate} className="flex-1 py-4 bg-zinc-100 rounded-2xl font-black flex items-center justify-center gap-2"><Navigation className="w-5 h-5" /> Navigation</button>
              </div>

              {currentRide.status === 'accepted' ? (
                <div className="space-y-3">
                  <input type="number" value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 4-digit PIN" className="w-full text-center text-4xl font-black py-6 bg-zinc-50 rounded-[32px] outline-none border-2 border-transparent focus:border-[#75C058] transition-all" />
                  <button onClick={() => updateRideStatus('arrived')} className={`w-full py-5 rounded-2xl text-xl font-black shadow-xl transition-all ${currentRide.status === 'arrived' ? 'bg-[#75C058] text-white opacity-50 cursor-not-allowed shadow-[#75C058]/20' : 'bg-[#FFC043] text-black shadow-[#FFC043]/20 hover:scale-[1.02]'}`}>
                    {currentRide.status === 'arrived' ? 'Arrived at Pickup' : 'I Have Arrived'}
                  </button>
                  <button onClick={() => updateRideStatus('started')} className={`w-full py-5 rounded-2xl text-xl font-black shadow-xl shadow-[#75C058]/20 transition-all ${!otp || otp.length < 4 ? 'bg-zinc-200 text-zinc-400 opacity-50 cursor-not-allowed' : 'bg-[#75C058] text-white hover:scale-[1.02]'}`}>
                    {currentRide.isDelivery ? 'Start Delivery' : 'Start Trip'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => updateRideStatus('completed')}
                  className={`w-full py-5 rounded-2xl text-xl font-black shadow-xl transition-all ${currentRide.isDelivery ? 'bg-[#75C058] text-white shadow-[#75C058]/20' : 'bg-rose-500 text-white shadow-rose-500/20'}`}
                >
                  {currentRide.isDelivery ? 'Mark as Delivered' : 'Complete Trip'}
                </button>
              )}
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Counter Offer Modal */}
      <Modal isOpen={showCounterModal} onClose={() => setShowCounterModal(false)} title="Make an Offer">
        <div className="p-8 space-y-8 text-center">
          <div className="bg-zinc-50 p-6 rounded-[32px] border border-zinc-100 space-y-2">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Original Offer</p>
            <p className="text-4xl font-black text-black">₹{selectedRideForCounter?.fare}</p>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-bold text-zinc-500">Your New Fare</p>
            <input type="number" value={counterOfferAmount} onChange={e => setCounterOfferAmount(e.target.value)} className="w-full text-center text-5xl font-black py-8 bg-zinc-50 rounded-[32px] outline-none text-[#75C058]" />
          </div>
          <button onClick={submitCounterOffer} className="w-full bg-black text-white py-6 rounded-[24px] text-xl font-black shadow-2xl shadow-black/20"><Send className="w-6 h-6 inline mr-2" /> Send Offer</button>
        </div>
      </Modal>
    </div>
  );
};

export default DriverDashboard;
