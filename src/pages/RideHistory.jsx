import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Clock, ChevronRight, Star, ArrowRight, XCircle, Shield, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import SafetyShield from '../components/SafetyShield';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const RideHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user?.token) return;
      try {
        const response = await fetch(`${API_URL}/api/rides/history?page=${page}`, {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        const data = await response.json();
        if (response.ok) {
          if (page === 1) setRides(data.rides || []);
          else setRides(prev => [...prev, ...(data.rides || [])]);
          setHasMore(data.currentPage < data.totalPages);
        }
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [page, user?.token]);

  const handleCancelRide = async (rideId) => {
    if (!user?.token) return;
    setCancellingId(rideId);
    try {
      const response = await fetch(`${API_URL}/api/rides/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ rideId, status: 'cancelled' })
      });
      const data = await response.json();
      if (response.ok) {
        setRides(prev => prev.map(r => r._id === rideId ? { ...r, status: 'cancelled' } : r));
        toast.success('Ride cancelled successfully');
      } else {
        toast.error(data.message || 'Failed to cancel ride');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredRides = filter === 'all' ? rides : rides.filter(r => r.status === filter);

  // Sort rides: active ones first, then by date
  const sortedRides = [...filteredRides].sort((a, b) => {
    const activeStatuses = ['searching', 'negotiating', 'booked', 'arrived', 'started'];
    const aIsActive = activeStatuses.includes(a.status);
    const bIsActive = activeStatuses.includes(b.status);

    if (aIsActive && !bIsActive) return -1;
    if (!aIsActive && bIsActive) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const activeRides = sortedRides.filter(r => ['searching', 'negotiating', 'booked', 'arrived', 'started'].includes(r.status));
  const pastRides = sortedRides.filter(r => !['searching', 'negotiating', 'booked', 'arrived', 'started'].includes(r.status));

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-[#6FCF97]/10 text-[#1F6F5F] border-[#6FCF97]/20',
      cancelled: 'bg-rose-50 text-rose-500 border-rose-100',
      searching: 'bg-amber-50 text-amber-600 border-amber-100',
      negotiating: 'bg-blue-50 text-blue-600 border-blue-100',
      booked: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      arrived: 'bg-purple-50 text-purple-600 border-purple-100',
      started: 'bg-cyan-50 text-cyan-600 border-cyan-100',
      scheduled: 'bg-[#F0E9B6]/40 text-[#3B3B3B]/40 border-[#1F6F5F]/10',
    };
    return styles[status] || 'bg-[#F0E9B6]/40 text-[#3B3B3B]/40 border-[#1F6F5F]/10';
  };

  const isActiveCancellable = (status) => ['searching', 'negotiating', 'booked'].includes(status);

  const RideCard = ({ ride, index, isActive }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className={`p-8 rounded-[32px] border transition-all group cursor-pointer relative overflow-hidden ${isActive
          ? 'bg-[#1F6F5F]/5 border-[#1F6F5F]/20 hover:shadow-2xl hover:shadow-[#1F6F5F]/10'
          : 'bg-white/40 border-[#1F6F5F]/5 hover:bg-white/60 hover:shadow-2xl hover:shadow-[#1F6F5F]/5'
        }`}
    >
      {/* Decorative mesh */}
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl pointer-events-none ${isActive ? 'bg-[#1F6F5F]/10' : 'bg-[#1F6F5F]/5'
        }`} />
      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <Calendar className="h-5 w-5 text-[#1F6F5F]" />
              </div>
              <div>
                <p className="font-black text-[#3B3B3B]">{new Date(ride.createdAt).toLocaleDateString()}</p>
                <p className="text-[10px] text-[#3B3B3B]/40 font-black uppercase tracking-widest">
                  {new Date(ride.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getStatusBadge(ride.status)}`}>
                {ride.status}
              </span>
              <span className="md:hidden text-xl font-black text-[#1F6F5F]">₹{ride.fare}</span>
            </div>
          </div>

          <div className="space-y-4 relative">
            <div className="absolute left-[7px] top-[8px] bottom-[8px] w-[1px] bg-[#1F6F5F]/10" />
            <div className="flex gap-4 relative">
              <div className="w-4 h-4 bg-[#1F6F5F] rounded-full mt-1 z-10 border-4 border-[#F0E9B6]" />
              <div>
                <p className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest">Pickup</p>
                <p className="font-bold text-[#3B3B3B] line-clamp-1">{ride.pickup?.address}</p>
              </div>
            </div>
            <div className="flex gap-4 relative">
              <div className="w-4 h-4 bg-rose-500 rounded-sm mt-1 z-10 border-4 border-[#F0E9B6]" />
              <div>
                <p className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest">Dropoff</p>
                <p className="font-bold text-[#3B3B3B] line-clamp-1">{ride.dropoff?.address}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-row md:flex-col justify-between items-end md:w-36 gap-3">
          <div className="hidden md:block text-right">
            <p className="text-2xl font-black text-[#1F6F5F]">₹{ride.fare}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {(user.role === 'rider' ? ride.driverRating : ride.riderRating) && (
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm">
                <Star className="h-3 w-3 text-amber-500 fill-amber-400" />
                <span className="text-xs font-bold">{user.role === 'rider' ? ride.driverRating : ride.riderRating}</span>
              </div>
            )}
            {/* Cancel Button for active rides */}
            {isActiveCancellable(ride.status) && (
              <button
                onClick={(e) => { e.stopPropagation(); handleCancelRide(ride._id); }}
                disabled={cancellingId === ride._id}
                className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest border border-rose-100 transition-all disabled:opacity-50"
              >
                {cancellingId === ride._id ? (
                  <div className="h-3 w-3 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#F0E9B6] pt-24 pb-12 px-6 lg:px-12">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-3 bg-white/40 hover:bg-white/60 rounded-2xl transition-all md:hidden border border-[#1F6F5F]/10">
              <ArrowLeft className="h-6 w-6 text-[#1F6F5F]" />
            </button>
            <div>
              <h1 className="text-5xl font-black text-[#3B3B3B] tracking-tighter">Your <span className="text-[#1F6F5F]">Activity</span></h1>
              <p className="text-[#3B3B3B]/40 font-bold mt-1">Review your journey chronicles</p>
            </div>
          </div>
          <div className="flex bg-white/40 p-1.5 rounded-[20px] border border-[#1F6F5F]/10">
            {['all', 'completed', 'cancelled'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2.5 rounded-[16px] text-sm font-black capitalize transition-all ${filter === f ? 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg' : 'text-[#3B3B3B]/40 hover:text-[#1F6F5F]'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Ride List */}
        <div className="space-y-6">
          {loading && page === 1 ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 border-4 border-[#1F6F5F] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (!sortedRides || sortedRides.length === 0) ? (
            <div className="text-center py-20 space-y-4 bg-white/40 rounded-[40px] border border-[#1F6F5F]/10">
              <div className="w-16 h-16 bg-[#1F6F5F]/5 rounded-full flex items-center justify-center mx-auto">
                <Clock className="h-8 w-8 text-[#1F6F5F]/20" />
              </div>
              <h3 className="text-lg font-black text-[#3B3B3B]">No trips found</h3>
              <p className="text-[#3B3B3B]/40 font-bold">Your journey history will appear here.</p>
            </div>
          ) : (
            <>
              {/* Active Rides Section */}
              {activeRides.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#1F6F5F]/5 border-l-4 border-[#1F6F5F] rounded-xl">
                    <div className="w-2 h-2 bg-[#6FCF97] rounded-full animate-pulse shadow-[0_0_8px_#6FCF97]" />
                    <span className="text-[10px] font-black text-[#1F6F5F] uppercase tracking-[0.2em]">Active Trips</span>
                  </div>
                  {activeRides.map((ride, i) => (
                    <RideCard key={ride._id} ride={ride} index={i} isActive={true} />
                  ))}
                </div>
              )}

              {/* Past Rides Section */}
              {pastRides.length > 0 && (
                <div className="space-y-4">
                  {(activeRides.length > 0 || filter !== 'all') && (
                    <div className="flex items-center gap-3 px-2 mt-10">
                      <span className="text-[10px] font-black text-[#3B3B3B]/20 uppercase tracking-[0.2em]">Past Activity</span>
                      <div className="flex-1 h-px bg-[#1F6F5F]/10" />
                    </div>
                  )}
                  {pastRides.map((ride, i) => (
                    <RideCard key={ride._id} ride={ride} index={i + activeRides.length} isActive={false} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Load More */}
        {hasMore && !loading && (
          <div className="text-center pt-8 pb-20">
            <button
              onClick={() => setPage(p => p + 1)}
              className="bg-[#1F6F5F]/5 text-[#1F6F5F] px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[#1F6F5F]/10 transition-all flex items-center gap-3 mx-auto"
            >
              Load More Activity <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Safety Shield */}
      <div className="fixed bottom-8 right-8 z-50">
        <SafetyShield />
      </div>
    </div>
  );
};

export default RideHistory;
