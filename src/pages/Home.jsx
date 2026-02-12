import React, { useState } from 'react';
import { ArrowRight, MapPin, Navigation, Calendar, Clock, Car, Gift, Smartphone, Globe, ShieldCheck, Star, ChevronRight, Zap, Shield, Heart } from 'lucide-react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');

  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'driver') return <Navigate to="/driver-dashboard" replace />;
  if (user?.role === 'rider') return <Navigate to="/rider-dashboard" replace />;

  const handleSeePrices = (e) => {
    e.preventDefault();
    if (user) {
      navigate(user.role === 'driver' ? '/driver-dashboard' : '/rider-dashboard');
    } else {
      navigate('/onboarding/auth');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-[#75C058]/30 selection:text-black">

      {/* --- PREMIUM HERO SECTION --- */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#75C058]/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] bg-blue-500/5 rounded-full blur-[100px]" />
          <div className="absolute top-[20%] right-[15%] w-[20%] h-[20%] bg-[#FFC043]/10 rounded-full blur-[80px] animate-bounce-slow" />
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Hero Text */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-black text-white px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide">
                <Zap className="w-4 h-4 text-[#75C058]" />
                <span>FAIR PRICES, ALWAYS</span>
              </motion.div>

              <motion.h1 variants={itemVariants} className="text-6xl lg:text-7xl font-black text-black leading-[1.05] tracking-tight">
                Your Ride. <br />
                <span className="text-[#75C058]">Your Price.</span><br />
                Your Way.
              </motion.h1>

              <motion.p variants={itemVariants} className="text-xl text-zinc-600 max-w-lg leading-relaxed">
                Experience the freedom of choice. Set your own fare, choose your driver, and travel with total transparency.
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-4">
                <button
                  onClick={() => navigate('/onboarding/auth')}
                  className="bg-black text-white px-8 py-4 rounded-2xl text-lg font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center gap-2 group"
                >
                  Start Riding
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <div className="flex -space-x-3 items-center ml-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-zinc-200 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i * 10}`} alt="user" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <div className="pl-6 text-sm font-medium text-zinc-500">
                    Trusted by 2M+ users
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Premium Booking Card (Glassmorphism) */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-[#75C058]/20 rounded-[40px] blur-3xl -z-10 animate-pulse-slow" />
              <div className="bg-white/80 backdrop-blur-2xl border border-white p-8 lg:p-10 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)]">
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-black mb-2">Book a ride</h3>
                  <div className="h-1 w-12 bg-[#75C058] rounded-full" />
                </div>

                <form onSubmit={handleSeePrices} className="space-y-5">
                  <div className="relative group">
                    <div className="absolute left-[20px] top-[24px] bottom-[24px] w-[1.5px] bg-zinc-200 group-focus-within:bg-[#75C058] transition-colors" />

                    <div className="space-y-4">
                      <div className="relative pl-12">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#75C058] rounded-full ring-4 ring-[#75C058]/20" />
                        <input
                          type="text"
                          placeholder="Pickup location"
                          value={pickup}
                          onChange={(e) => setPickup(e.target.value)}
                          className="w-full bg-zinc-100/50 border border-transparent focus:border-[#75C058]/30 focus:bg-white px-5 py-4 rounded-2xl text-lg font-medium outline-none transition-all placeholder:text-zinc-400"
                        />
                      </div>
                      <div className="relative pl-12">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#FFC043] rounded-sm ring-4 ring-[#FFC043]/20" />
                        <input
                          type="text"
                          placeholder="Where to?"
                          value={dropoff}
                          onChange={(e) => setDropoff(e.target.value)}
                          className="w-full bg-zinc-100/50 border border-transparent focus:border-[#75C058]/30 focus:bg-white px-5 py-4 rounded-2xl text-lg font-medium outline-none transition-all placeholder:text-zinc-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2 overflow-x-auto no-scrollbar pb-2">
                    {['Home', 'Work', 'Airport'].map(tag => (
                      <button key={tag} type="button" className="px-4 py-2 bg-zinc-100 hover:bg-[#75C058]/10 hover:text-[#75C058] rounded-xl text-sm font-bold text-zinc-500 transition-all whitespace-nowrap">
                        {tag}
                      </button>
                    ))}
                  </div>

                  <button type="submit" className="w-full bg-[#75C058] text-white py-5 rounded-2xl text-xl font-bold hover:bg-[#63A348] hover:shadow-lg hover:shadow-[#75C058]/30 active:scale-[0.98] transition-all mt-4">
                    See Prices
                  </button>
                </form>
              </div>

              {/* Float badge */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 border border-zinc-100 hidden sm:flex"
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">Average Rating</p>
                  <p className="text-lg font-black text-black leading-none">4.9 / 5.0</p>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="py-32 bg-zinc-50/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-20 max-w-2xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-black text-black mb-6 tracking-tight">Simple. Fair. Fast.</h2>
            <p className="text-lg text-zinc-500 leading-relaxed">We've removed the middleman and the hidden algorithms. Just real people making real deals.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Navigation className="w-8 h-8" />,
                title: "Choose Route",
                desc: "Enter your pickup and drop-off points to find nearby drivers in seconds.",
                color: "bg-blue-500"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Offer Your Fare",
                desc: "Suggest a price that works for you. No hidden surge pricing or automated spikes.",
                color: "bg-[#75C058]"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Select Driver",
                desc: "Pick the best driver based on their rating, vehicle model, and counter-offer.",
                color: "bg-[#FFC043]"
              }
            ].map((step, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -10 }}
                className="bg-white p-10 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] transition-all border border-zinc-100 relative group overflow-hidden"
              >
                <div className={`w-16 h-16 ${step.color} text-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-black/5`}>
                  {step.icon}
                </div>
                <h3 className="text-2xl font-bold text-black mb-4">{step.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{step.desc}</p>
                <div className="absolute -bottom-4 -right-4 text-9xl font-black text-zinc-100 group-hover:text-zinc-200 transition-colors pointer-events-none">
                  0{idx + 1}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PREMIUM DRIVER SECTION --- */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="bg-[#1D1D1D] rounded-[48px] overflow-hidden relative shadow-2xl shadow-black/20">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-[#75C058]/5 blur-3xl -z-0" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#75C058]/10 rounded-full blur-[80px]" />

            <div className="grid lg:grid-cols-2 items-center relative z-10">
              <div className="p-12 lg:p-20 space-y-8">
                <div className="inline-flex items-center gap-2 bg-[#75C058] text-white px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase">
                  Earn more with RideDeck
                </div>
                <h2 className="text-4xl lg:text-6xl font-black text-white leading-[1.1] tracking-tighter">
                  Drive at your <br />
                  <span className="text-[#75C058]">Own Terms.</span>
                </h2>
                <p className="text-xl text-zinc-400 font-medium leading-relaxed max-w-lg">
                  Join the world's most transparent ride-sharing community. No hidden algorithms, no automatic bans, and 0% commission on your first 30 days.
                </p>

                <div className="grid sm:grid-cols-2 gap-8 pt-4">
                  <div className="space-y-2">
                    <CheckCircle className="w-6 h-6 text-[#75C058]" />
                    <h4 className="font-bold text-white">Daily Payouts</h4>
                    <p className="text-sm text-zinc-500 font-medium">Get your earnings instantly to your wallet. No waiting until next week.</p>
                  </div>
                  <div className="space-y-2">
                    <ShieldCheck className="w-6 h-6 text-[#75C058]" />
                    <h4 className="font-bold text-white">Direct Deals</h4>
                    <p className="text-sm text-zinc-500 font-medium">You choose your passengers and your price. You are the boss.</p>
                  </div>
                </div>

                <div className="pt-8">
                  <button
                    onClick={() => navigate('/onboarding/auth')}
                    className="bg-[#75C058] text-white px-10 py-5 rounded-2xl text-xl font-black hover:bg-[#63A348] hover:scale-105 active:scale-95 transition-all flex items-center gap-3 shadow-xl shadow-[#75C058]/20"
                  >
                    Register as a Driver
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="hidden lg:block relative h-full min-h-[600px] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#1D1D1D] via-transparent to-transparent z-10" />
                <img
                  src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80"
                  alt="Driver"
                  className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-[2s]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- BANNER / QUOTE --- */}
      <section className="py-24 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[50%] h-full bg-[#75C058]/10 skew-x-[-20deg] translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl lg:text-6xl font-black leading-tight mb-6">
              Empowering Millions <br />To Set Their Own Course.
            </h2>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-current" />
                <span className="text-xl font-bold">100M+ Rides</span>
              </div>
              <div className="w-[1px] h-8 bg-zinc-800" />
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-400" />
                <span className="text-xl font-bold">30+ Countries</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/onboarding/auth')}
            className="bg-white text-black px-12 py-5 rounded-2xl text-xl font-black hover:bg-[#75C058] transition-colors"
          >
            Join the Movement
          </button>
        </div>
      </section>

      {/* --- TESTIMONIALS / BOTTOM SECTION --- */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center text-zinc-400 font-bold uppercase tracking-widest text-sm mb-20 animate-pulse">
          Trusted by Industry Leaders
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="bg-zinc-900 rounded-[40px] p-12 lg:p-20 relative overflow-hidden group">
            <div className="absolute top-[-50%] right-[-10%] w-[60%] h-[150%] bg-[#75C058]/20 rotate-12 blur-[100px]" />
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl lg:text-5xl font-black text-white mb-8 leading-tight">
                  Ready to take <br /><span className="text-[#75C058]">control?</span>
                </h2>
                <p className="text-xl text-zinc-400 mb-10 leading-relaxed">
                  Stop paying for hidden algorithms. Experience the most transparent ride-sharing platform ever built.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/onboarding/auth" className="bg-[#75C058] text-white px-10 py-5 rounded-2xl text-lg font-black text-center transition-all hover:scale-105 active:scale-95 shadow-xl shadow-[#75C058]/20">
                    Sign Up Now
                  </Link>
                  <Link to="/about" className="bg-zinc-800 text-white px-10 py-5 rounded-2xl text-lg font-black text-center transition-all hover:bg-zinc-700">
                    Learn More
                  </Link>
                </div>
              </div>
              <div className="relative">
                <motion.div
                  animate={{ rotate: [0, 5, 0], scale: [1, 1.02, 1] }}
                  transition={{ duration: 10, repeat: Infinity }}
                  className="bg-zinc-800/50 backdrop-blur-xl border border-zinc-700 p-8 rounded-[32px] shadow-2xl"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-[#75C058] to-emerald-300 rounded-full" />
                    <div>
                      <p className="font-bold text-white">Alex Johnson</p>
                      <p className="text-sm text-zinc-500 font-medium">Daily Commuter</p>
                    </div>
                  </div>
                  <p className="text-2xl font-medium text-white italic leading-relaxed">
                    "RideDeck changed how I think about travel. I save 30% on every ride because I choose the price. It's truly revolutionary."
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Decoration */}
      <footer className="py-12 border-t border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <p className="text-2xl font-black tracking-tighter">Ride<span className="text-[#75C058]">Deck</span></p>
          <p className="text-zinc-400 text-sm font-medium">© 2026 RideDeck Technologies Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;

