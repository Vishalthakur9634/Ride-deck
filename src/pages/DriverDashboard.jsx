import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car, MapPin, Navigation, Star, Clock, CheckCircle, Shield, Banknote, Power,
  AlertCircle, Calendar, Zap, Crown, MessageSquare, Send, X, TrendingUp,
  ShieldCheck, ChevronRight, Phone, User, LogOut, AlertTriangle, Menu, Gift
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Map from '../components/Map';
import Modal from '../components/Modal';
import BottomSheet from '../components/BottomSheet';
import Sidebar from '../components/Sidebar';
import SafetyShield from '../components/SafetyShield';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const DriverDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const { socket, isOnline, setIsOnline } = useSocket();
  const navigate = useNavigate();

  // ─── State ─────────────────────────────────────────────────────────────────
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
    { lat: 28.6139, lng: 77.2090, radius: 2000, color: '#1F6F5F' },
    { lat: 28.5355, lng: 77.3910, radius: 1500, color: '#6FCF97' },
    { lat: 28.4595, lng: 77.0266, radius: 1800, color: '#1F6F5F' },
  ]);

  // Messaging
  const [messages, setMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  // ─── Ticker Logic (Premium Polish) ──────────────────────────────────────────
  const [displayEarnings, setDisplayEarnings] = useState(0);
  useEffect(() => {
    if (stats.todayEarnings > displayEarnings) {
      const interval = setInterval(() => {
        setDisplayEarnings(prev => {
          if (prev >= stats.todayEarnings) {
            clearInterval(interval);
            return stats.todayEarnings;
          }
          return prev + 1;
        });
      }, 30);
      return () => clearInterval(interval);
    } else {
      setDisplayEarnings(stats.todayEarnings);
    }
  }, [stats.todayEarnings]);

  // ─── API & Socket ──────────────────────────────────────────────────────────
  const lastFetchToken = useRef(null);

  useEffect(() => {
    if (user) setIsOnline(!!user.isOnline);
  }, [user?.isOnline]);

  const fetchStats = async () => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_URL}/api/driver/stats`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) setStats(await response.json());
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    fetchStats();
  }, [user?.token]);

  useEffect(() => {
    const fetchActiveRide = async () => {
      if (!user?.token) return;
      setFetchingActiveRide(true);
      try {
        const res = await fetch(`${API_URL}/api/rides/my-ride`, {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        const data = await res.json();
        if (data) {
          setCurrentRide(data);
          if (data.messages) setMessages(data.messages);
        }
      } catch (error) { console.error(error); }
      finally { setFetchingActiveRide(false); }
    };
    fetchActiveRide();
  }, [user?.token]);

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
  }, [currentRide, socket, user?._id, isOnline]);

  useEffect(() => {
    if (!socket) return;
    socket.on('newRideRequest', (ride) => {
      setAvailableRides(prev => {
        if (prev.some(r => r._id === ride._id)) return prev;
        return [ride, ...prev];
      });
      toast.success('New Ride Request!', { icon: '🚖', duration: 4000 });
    });

    socket.on('rideStatusUpdate', (ride) => {
      if (ride.status === 'cancelled') {
        setCurrentRide(null);
        setOtp('');
        toast.error('Rider cancelled the trip');
      }
    });

    socket.on('riderCounter', (data) => {
      setAvailableRides(prev => prev.map(ride =>
        ride._id === data.rideId ? { ...ride, fare: data.amount, counterOffer: data.amount } : ride
      ));
      toast((t) => (
        <div className="flex flex-col gap-2 p-1">
          <span className="font-black text-sm text-[#1F6F5F]">Rider Counter: ₹{data.amount}</span>
          <div className="flex gap-2">
            <button
              onClick={() => { handleAcceptRide(data.rideId); toast.dismiss(t.id); }}
              className="px-4 py-2 bg-[#1F6F5F] text-[#F0E9B6] text-[10px] rounded-xl font-black uppercase tracking-widest shadow-lg"
            >
              Accept
            </button>
            <button onClick={() => toast.dismiss(t.id)} className="px-4 py-2 bg-white/50 text-[10px] rounded-xl font-bold uppercase text-[#3B3B3B]">Skip</button>
          </div>
        </div>
      ), { duration: 10000 });
    });

    socket.on('receive-message', (data) => {
      setMessages(prev => [...prev, { text: data.message, senderId: data.from, timestamp: new Date() }]);
      if (!showChat) toast(`Message: ${data.message}`, { icon: '💬' });
    });

    return () => {
      socket.off('newRideRequest');
      socket.off('rideStatusUpdate');
      socket.off('riderCounter');
      socket.off('receive-message');
    };
  }, [socket, currentRide, showChat]);

  // ─── Handlers ──────────────────────────────────────────────────────────────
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
          toast.success('You are now active');
        } else toast('Offline', { icon: '🌙' });
      } else {
        if (data.message?.includes('Subscription')) setShowSubscriptionModal(true);
        else toast.error(data.message);
      }
    } catch (e) { toast.error('Status update failed'); }
  };

  const handleAcceptRide = async (rideId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/rides/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ rideId }),
      });
      const data = await response.json();
      if (response.ok) {
        setCurrentRide(data);
        setAvailableRides([]);
        toast.success('Ride confirmed!');
      } else toast.error(data.message);
    } catch (e) { toast.error('Failed to accept'); }
    finally { setLoading(false); }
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
          fetchStats();
          toast.success('Trip Completed!');
        } else {
          setCurrentRide(data);
          if (status === 'arrived') toast.success('Rider notified!');
          if (status === 'started') toast.success('Trip Started!');
        }
      } else toast.error(data.message);
    } catch (e) { toast.error('Update failed'); }
  };

  const sendMessage = async (textOverride = null) => {
    const textToSend = textOverride || newMessage;
    if (!currentRide || !textToSend.trim()) return;
    socket.emit('send-message', {
      to: currentRide.riderId._id,
      message: textToSend,
      senderName: user.name
    });
    setMessages(prev => [...prev, { text: textToSend, senderId: user._id, timestamp: new Date() }]);
    setNewMessage('');
  };

  // ─── Render Helpers ────────────────────────────────────────────────────────
  if (fetchingActiveRide) return <div className="h-screen flex items-center justify-center bg-[#F0E9B6]"><div className="w-12 h-12 border-4 border-[#1F6F5F] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="h-screen w-full relative bg-[#F0E9B6] overflow-hidden">
      {/* 1. Full Screen Map */}
      <div className="absolute inset-0 z-0">
        <Map
          center={currentLocation ? [currentLocation.lat, currentLocation.lng] : [28.6139, 77.2090]}
          pickup={currentRide?.pickup?.coordinates ? [currentRide.pickup.coordinates[1], currentRide.pickup.coordinates[0]] : null}
          dropoff={currentRide?.dropoff?.coordinates ? [currentRide.dropoff.coordinates[1], currentRide.dropoff.coordinates[0]] : null}
          driverLocation={currentLocation}
          bottomPadding={currentRide || (isOnline && availableRides.length > 0) ? 400 : 150}
          nearbyDrivers={[]} // Don't show other drivers on driver's own map
          heatmapData={isOnline && !currentRide ? heatmapData : []}
        />
        
        {/* Verification Barrier */}
        {user.kycStatus !== 'verified' && (
          <div className="absolute inset-0 z-50 bg-[#3B3B3B]/40 backdrop-blur-md flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#F0E9B6] rounded-[40px] p-10 max-w-md w-full text-center space-y-8 shadow-2xl border border-[#1F6F5F]/10">
              <div className="w-20 h-20 bg-[#1F6F5F]/10 rounded-full flex items-center justify-center mx-auto"><ShieldCheck className="w-10 h-10 text-[#1F6F5F]" /></div>
              <div className="space-y-3"><h3 className="text-3xl font-black text-[#1F6F5F] tracking-tight">Access Locked</h3><p className="text-[#3B3B3B]/60 font-medium">Verify your KYC to unlock driver features.</p></div>
              <button onClick={() => navigate('/kyc')} className="indrive-btn w-full">Verify Identity</button>
            </motion.div>
          </div>
        )}

        <button onClick={() => setIsSidebarOpen(true)} className="absolute top-4 left-4 z-10 bg-[#F0E9B6] p-3 rounded-full shadow-lg border border-[#1F6F5F]/10"><Menu className="w-6 h-6 text-[#1F6F5F]" /></button>

        {isOnline && !currentRide && (
          <div className="absolute top-4 right-4 z-10">
            <div className="bg-[#F0E9B6]/80 backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-3 border border-[#1F6F5F]/10 shadow-xl">
              <div className="online-dot" />
              <span className="text-[10px] font-black text-[#1F6F5F] uppercase tracking-widest">Marketplace Active</span>
            </div>
          </div>
        )}
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Floating Control Center */}
      <AnimatePresence>
        {!currentRide && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="absolute bottom-8 left-4 right-4 z-40 space-y-4">
            <div onClick={() => setShowEarningsSummary(true)} className="bg-[#3B3B3B] rounded-[32px] p-6 text-[#F0E9B6] flex justify-between items-center shadow-float-dark cursor-pointer hover:scale-[1.01] transition-transform">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center"><Banknote className="w-6 h-6 text-[#6FCF97]" /></div>
                <div>
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Today's Profit</p>
                  <p className="text-2xl font-black text-[#6FCF97]">₹{displayEarnings}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 opacity-20" />
            </div>

            <button onClick={handleToggleOnline} className={`w-full py-6 rounded-[32px] flex items-center justify-center gap-4 text-xl font-black shadow-2xl transition-all active:scale-[0.98] border-b-4 ${isOnline ? 'bg-[#1F6F5F] text-[#F0E9B6] border-[#164f43]' : 'bg-[#3B3B3B] text-[#F0E9B6] border-zinc-900'}`}>
              <Power className={`w-6 h-6 ${isOnline ? 'text-[#6FCF97]' : 'text-white/20'}`} />
              {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ride Requests Feed */}
      {isOnline && !currentRide && availableRides.length > 0 && (
        <BottomSheet isOpen={true} title={`Requests (${availableRides.length})`} blocking={false}>
          <div className="space-y-4 pb-10 max-h-[40vh] overflow-y-auto no-scrollbar">
            {availableRides.map((ride) => (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} key={ride._id} className="bg-white/50 rounded-[32px] p-6 border border-[#1F6F5F]/5 shadow-premium">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#1F6F5F]/10 rounded-full flex items-center justify-center"><UserIcon className="text-[#1F6F5F]" /></div>
                    <div>
                      <h4 className="font-black text-[#1F6F5F]">{ride.riderId?.name || 'Rider'}</h4>
                      <div className="flex items-center gap-1 mt-0.5"><Star className="w-3 h-3 fill-[#FFC043] text-[#FFC043]" /><span className="text-xs font-black text-[#3B3B3B]/40">4.9</span></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-[#1F6F5F]">₹{ride.fare}</p>
                    <p className="text-[10px] font-black text-[#3B3B3B]/30 uppercase">Market Price</p>
                  </div>
                </div>
                <div className="space-y-3 bg-white/40 p-4 rounded-2xl mt-4 border border-white/50">
                  <div className="flex items-start gap-3"><div className="w-2 h-2 mt-1.5 bg-[#6FCF97] rounded-full" /><p className="text-xs font-bold text-[#3B3B3B] line-clamp-1">{ride.pickup}</p></div>
                  <div className="flex items-start gap-3"><div className="w-2 h-2 mt-1.5 bg-rose-500 rounded-sm" /><p className="text-xs font-bold text-[#3B3B3B] line-clamp-1">{ride.dropoff}</p></div>
                </div>
                <div className="flex gap-3 mt-5">
                  <button onClick={() => { setSelectedRideForCounter(ride); setCounterOfferAmount(Math.round(ride.fare * 1.2)); setShowCounterModal(true); }} className="flex-1 py-4 bg-white/60 rounded-2xl font-black text-[#1F6F5F] text-sm hover:bg-white transition-all">Offer</button>
                  <button onClick={() => handleAcceptRide(ride._id)} className="flex-1 py-4 bg-[#1F6F5F] text-[#F0E9B6] rounded-2xl font-black text-sm shadow-xl hover:bg-[#164f43] transition-all">Accept</button>
                </div>
              </motion.div>
            ))}
          </div>
        </BottomSheet>
      )}

      {/* Active Ride Control Panel */}
      {currentRide && (
        <BottomSheet isOpen={true} title={currentRide.status === 'accepted' ? 'Pickup' : 'On Trip'} blocking={false}>
          <div className="space-y-6 pb-10">
            <div className="bg-[#3B3B3B] p-6 rounded-[32px] text-[#F0E9B6] shadow-float-dark flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#1F6F5F]/20 rounded-full -mr-12 -mt-12 blur-2xl" />
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center"><UserIcon className="w-8 h-8 text-[#F0E9B6]" /></div>
                <div><h4 className="text-xl font-black">{currentRide.riderId?.name || 'Rider'}</h4><p className="text-[#6FCF97] font-black text-xs uppercase tracking-widest">Premium Partner</p></div>
              </div>
              <div className="text-right relative z-10"><p className="text-3xl font-black text-[#6FCF97]">₹{currentRide.fare}</p><p className="text-[10px] font-black text-[#F0E9B6]/40 uppercase tracking-[0.2em]">{currentRide.paymentMethod}</p></div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowChat(true)} className="py-4 bg-white/40 border border-[#1F6F5F]/10 rounded-2xl font-black flex items-center justify-center gap-2 text-[#1F6F5F] hover:bg-white transition-all"><MessageSquare className="w-5 h-5" /> Chat</button>
              <button onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${(currentRide.status === 'accepted' ? currentRide.pickup : currentRide.dropoff).coordinates[1]},${(currentRide.status === 'accepted' ? currentRide.pickup : currentRide.dropoff).coordinates[0]}`, '_blank')} className="py-4 bg-white/40 border border-[#1F6F5F]/10 rounded-2xl font-black flex items-center justify-center gap-2 text-[#1F6F5F] hover:bg-white transition-all"><Navigation className="w-5 h-5" /> Navi</button>
            </div>

            {currentRide.status === 'accepted' || currentRide.status === 'arrived' ? (
              <div className="space-y-4">
                <div className="relative">
                  <input type="number" value={otp} onChange={e => setOtp(e.target.value)} placeholder="ENTER PIN" className="w-full text-center text-5xl font-black py-8 bg-white/60 border-2 border-transparent focus:border-[#1F6F5F]/20 rounded-[40px] outline-none text-[#1F6F5F] shadow-inner tracking-[8px] placeholder:tracking-normal placeholder:text-xl" />
                  {(!otp || otp.length < 4) && <div className="absolute right-6 top-1/2 -translate-y-1/2"><AlertCircle className="w-6 h-6 text-rose-500/20" /></div>}
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <button onClick={() => updateRideStatus('arrived')} className={`py-5 rounded-[24px] text-lg font-black transition-all ${currentRide.status === 'arrived' ? 'bg-[#1F6F5F]/10 text-[#1F6F5F]/40 cursor-not-allowed' : 'bg-[#6FCF97] text-[#1F6F5F] shadow-xl hover:scale-[1.01]'}`}>I HAVE ARRIVED</button>
                  <button onClick={() => updateRideStatus('started')} disabled={!otp || otp.length < 4} className={`py-6 rounded-[24px] text-xl font-black shadow-2xl transition-all ${!otp || otp.length < 4 ? 'bg-[#3B3B3B]/10 text-[#3B3B3B]/20 grayscale' : 'bg-[#1F6F5F] text-[#F0E9B6] hover:scale-[1.01]'}`}>START TRIP</button>
                </div>
              </div>
            ) : (
              <button onClick={() => updateRideStatus('completed')} className="w-full py-6 bg-[#1F6F5F] text-[#F0E9B6] rounded-[24px] text-xl font-black shadow-2xl hover:scale-[1.01] transition-all">COMPLETE TRIP</button>
            )}
          </div>
        </BottomSheet>
      )}

      {/* Modals & Summaries */}
      <BottomSheet isOpen={showEarningsSummary} onClose={() => setShowEarningsSummary(false)} title="Dashboard Stats">
        <div className="space-y-6 pb-12">
          <div className="bg-[#3B3B3B] rounded-[40px] p-8 text-[#F0E9B6] space-y-8 shadow-float-dark">
            <div className="flex justify-between items-center">
              <div><p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Total Earnings</p><p className="text-6xl font-black text-[#6FCF97]">₹{stats.todayEarnings}</p></div>
              <Crown className="w-16 h-16 text-[#FFC043] opacity-20" />
            </div>
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5">
              <div><p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Trips Today</p><p className="text-3xl font-black">{stats.totalRides}</p></div>
              <div><p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Wallet Credit</p><p className="text-3xl font-black text-[#6FCF97]">₹{stats.walletBalance}</p></div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <button onClick={() => navigate('/wallet')} className="indrive-btn w-full">Cash Out</button>
            <button onClick={() => setShowEarningsSummary(false)} className="w-full py-5 text-[#3B3B3B]/40 font-black uppercase text-xs tracking-widest">Close Dashboard</button>
          </div>
        </div>
      </BottomSheet>

      <Modal isOpen={showCounterModal} onClose={() => setShowCounterModal(false)} title="Custom Offer">
        <div className="p-8 space-y-8 text-center">
          <div className="bg-[#F0E9B6] p-6 rounded-[32px] border border-[#1F6F5F]/10 space-y-2">
            <p className="text-[10px] font-black text-[#1F6F5F]/40 uppercase tracking-widest">Rider's Price</p>
            <p className="text-4xl font-black text-[#1F6F5F]">₹{selectedRideForCounter?.fare}</p>
          </div>
          <div className="space-y-4">
            <p className="text-xs font-black text-[#3B3B3B]/40 uppercase tracking-widest">Your Proposal</p>
            <input type="number" value={counterOfferAmount} onChange={e => setCounterOfferAmount(e.target.value)} className="w-full text-center text-6xl font-black py-8 bg-[#F0E9B6] border-2 border-transparent focus:border-[#1F6F5F]/20 rounded-[40px] outline-none text-[#1F6F5F]" />
          </div>
          <button onClick={submitCounterOffer} className="indrive-btn w-full flex items-center justify-center gap-3"><Send className="w-6 h-6" /> Send Offer</button>
        </div>
      </Modal>

      {/* Chat Component */}
      <BottomSheet isOpen={showChat} onClose={() => setShowChat(false)} title="Chat">
        <div className="flex flex-col h-[50vh]">
          <div className="flex-1 overflow-y-auto space-y-4 p-4 no-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.senderId === user?._id ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-bold ${msg.senderId === user?._id ? 'bg-[#1F6F5F] text-[#F0E9B6]' : 'bg-white text-[#3B3B3B] shadow-sm'}`}>{msg.text}</div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-[#1F6F5F]/5 flex gap-2">
            <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a message..." className="flex-1 bg-white/60 px-5 rounded-2xl outline-none font-bold text-sm" />
            <button onClick={() => sendMessage()} className="w-12 h-12 bg-[#1F6F5F] text-[#F0E9B6] rounded-2xl flex items-center justify-center"><Send className="w-5 h-5" /></button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};

export default DriverDashboard;
