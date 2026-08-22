import React, { useState } from 'react';
import { ArrowRight, MapPin, Navigation, Calendar, Clock, Car, Gift, Smartphone, Globe, ShieldCheck, Star, ChevronRight, Zap, Shield, Heart, CheckCircle } from 'lucide-react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'driver') return <Navigate to="/driver-dashboard" replace />;
  if (user?.role === 'rider') return <Navigate to="/rider-dashboard" replace />;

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
    <div className="min-h-screen bg-[#F0E9B6] font-sans selection:bg-[#1F6F5F]/30 selection:text-[#3B3B3B]">

      {/* --- PREMIUM HERO SECTION --- */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#1F6F5F]/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] bg-[#6FCF97]/5 rounded-full blur-[100px]" />
          <div className="absolute top-[20%] right-[15%] w-[20%] h-[20%] bg-[#1F6F5F]/5 rounded-full blur-[80px] animate-bounce-slow" />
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
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-[#3B3B3B] text-[#F0E9B6] px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide">
                <Zap className="w-4 h-4 text-[#6FCF97]" />
                <span>FAIR PRICES, ALWAYS</span>
              </motion.div>

              <motion.h1 variants={itemVariants} className="text-6xl lg:text-7xl font-black text-[#1F6F5F] leading-[1.05] tracking-tight">
                Your Ride. <br />
                <span className="text-[#6FCF97]">Your Price.</span><br />
                Your Way.
              </motion.h1>

              <motion.p variants={itemVariants} className="text-xl text-[#3B3B3B]/70 max-w-lg leading-relaxed">
                Experience the freedom of choice. Set your own fare, choose your driver, and travel with total transparency.
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-4">
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-[#1F6F5F] text-[#F0E9B6] px-8 py-4 rounded-2xl text-lg font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-[#1F6F5F]/20 flex items-center gap-2 group"
                >
                  Start Riding
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <div className="flex -space-x-3 items-center ml-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-[#F0E9B6] bg-[#3B3B3B]/10 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i * 10}`} alt="user" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <div className="pl-6 text-sm font-medium text-[#3B3B3B]/50">
                    Trusted by 2M+ users
                  </div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="py-32 bg-[#E5DEAC]/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-20 max-w-2xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-black text-[#1F6F5F] mb-6 tracking-tight">Simple. Fair. Fast.</h2>
            <p className="text-lg text-[#3B3B3B]/60 leading-relaxed">We've removed the middleman and the hidden algorithms. Just real people making real deals.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Navigation className="w-8 h-8" />,
                title: "Choose Route",
                desc: "Enter your pickup and drop-off points to find nearby drivers in seconds.",
                color: "bg-[#1F6F5F]"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Offer Your Fare",
                desc: "Suggest a price that works for you. No hidden surge pricing or automated spikes.",
                color: "bg-[#6FCF97]"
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
                className="bg-white/40 backdrop-blur-md p-10 rounded-[32px] shadow-[0_20px_50px_rgba(31,111,95,0.05)] hover:shadow-[0_40px_80px_rgba(31,111,95,0.1)] transition-all border border-[#1F6F5F]/10 relative group overflow-hidden"
              >
                <div className={`w-16 h-16 ${step.color} ${step.color === 'bg-[#6FCF97]' ? 'text-[#1F6F5F]' : 'text-[#F0E9B6]'} rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-[#1F6F5F]/10`}>
                  {step.icon}
                </div>
                <h3 className="text-2xl font-bold text-[#1F6F5F] mb-4">{step.title}</h3>
                <p className="text-[#3B3B3B]/60 leading-relaxed">{step.desc}</p>
                <div className="absolute -bottom-4 -right-4 text-9xl font-black text-[#1F6F5F]/5 group-hover:text-[#1F6F5F]/10 transition-colors pointer-events-none">
                  0{idx + 1}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PREMIUM DRIVER SECTION --- */}
      <section className="py-32 bg-[#F0E9B6]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="bg-[#1F6F5F] rounded-[48px] overflow-hidden relative shadow-2xl shadow-[#1F6F5F]/20">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-[#6FCF97]/5 blur-3xl -z-0" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#6FCF97]/10 rounded-full blur-[80px]" />

            <div className="grid lg:grid-cols-2 items-center relative z-10">
              <div className="p-12 lg:p-20 space-y-8">
                <div className="inline-flex items-center gap-2 bg-[#6FCF97] text-[#1F6F5F] px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase">
                  Earn more with RideDeck
                </div>
                <h2 className="text-4xl lg:text-6xl font-black text-[#F0E9B6] leading-[1.1] tracking-tighter">
                  Drive at your <br />
                  <span className="text-[#6FCF97]">Own Terms.</span>
                </h2>
                <p className="text-xl text-[#F0E9B6]/70 font-medium leading-relaxed max-w-lg">
                  Join the world's most transparent ride-sharing community. No hidden algorithms, no automatic bans, and 0% commission on your first 30 days.
                </p>

                <div className="grid sm:grid-cols-2 gap-8 pt-4">
                  <div className="space-y-2">
                    <CheckCircle className="w-6 h-6 text-[#6FCF97]" />
                    <h4 className="font-bold text-[#F0E9B6]">Daily Payouts</h4>
                    <p className="text-sm text-[#F0E9B6]/50 font-medium">Get your earnings instantly to your wallet. No waiting until next week.</p>
                  </div>
                  <div className="space-y-2">
                    <ShieldCheck className="w-6 h-6 text-[#6FCF97]" />
                    <h4 className="font-bold text-[#F0E9B6]">Direct Deals</h4>
                    <p className="text-sm text-[#F0E9B6]/50 font-medium">You choose your passengers and your price. You are the boss.</p>
                  </div>
                </div>

                <div className="pt-8">
                  <button
                    onClick={() => navigate('/signup')}
                    className="bg-[#6FCF97] text-[#1F6F5F] px-10 py-5 rounded-2xl text-xl font-black hover:bg-[#5bb884] hover:scale-105 active:scale-95 transition-all flex items-center gap-3 shadow-xl shadow-[#6FCF97]/20"
                  >
                    Register as a Driver
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="hidden lg:block relative h-full min-h-[600px] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#1F6F5F] via-transparent to-transparent z-10" />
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
      <section className="py-24 bg-[#3B3B3B] text-[#F0E9B6] overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[50%] h-full bg-[#1F6F5F]/20 skew-x-[-20deg] translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl lg:text-6xl font-black leading-tight mb-6 text-[#F0E9B6]">
              Empowering Millions <br />To Set Their Own Course.
            </h2>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-400 fill-current" />
                <span className="text-xl font-bold">100M+ Rides</span>
              </div>
              <div className="w-[1px] h-8 bg-[#F0E9B6]/10" />
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-300" />
                <span className="text-xl font-bold">30+ Countries</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/signup')}
            className="bg-[#F0E9B6] text-[#1F6F5F] px-12 py-5 rounded-2xl text-xl font-black hover:bg-[#6FCF97] transition-colors"
          >
            Join the Movement
          </button>
        </div>
      </section>

      {/* --- TESTIMONIALS / BOTTOM SECTION --- */}
      <section className="py-32 bg-[#F0E9B6]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center text-[#1F6F5F]/40 font-bold uppercase tracking-widest text-sm mb-20 animate-pulse">
          Trusted by Industry Leaders
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="bg-[#1F6F5F] rounded-[40px] p-12 lg:p-20 relative overflow-hidden group">
            <div className="absolute top-[-50%] right-[-10%] w-[60%] h-[150%] bg-[#6FCF97]/5 rotate-12 blur-[100px]" />
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl lg:text-5xl font-black text-[#F0E9B6] mb-8 leading-tight">
                  Ready to take <br /><span className="text-[#6FCF97]">control?</span>
                </h2>
                <p className="text-xl text-[#F0E9B6]/70 mb-10 leading-relaxed">
                  Stop paying for hidden algorithms. Experience the most transparent ride-sharing platform ever built.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/signup" className="bg-[#6FCF97] text-[#1F6F5F] px-10 py-5 rounded-2xl text-lg font-black text-center transition-all hover:scale-105 active:scale-95 shadow-xl shadow-[#6FCF97]/20">
                    Sign Up Now
                  </Link>
                  <Link to="/about" className="bg-white/10 text-[#F0E9B6] px-10 py-5 rounded-2xl text-lg font-black text-center transition-all hover:bg-white/20">
                    Learn More
                  </Link>
                </div>
              </div>
              <div className="relative">
                <motion.div
                  animate={{ rotate: [0, 5, 0], scale: [1, 1.02, 1] }}
                  transition={{ duration: 10, repeat: Infinity }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[32px] shadow-2xl"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-[#6FCF97] to-[#1F6F5F] rounded-full" />
                    <div>
                      <p className="font-bold text-[#F0E9B6]">Alex Johnson</p>
                      <p className="text-sm text-[#F0E9B6]/50 font-medium">Daily Commuter</p>
                    </div>
                  </div>
                  <p className="text-2xl font-medium text-[#F0E9B6] italic leading-relaxed">
                    "RideDeck changed how I think about travel. I save 30% on every ride because I choose the price. It's truly revolutionary."
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Decoration */}
      <footer className="py-12 border-t border-[#1F6F5F]/10 bg-[#F0E9B6]">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <p className="text-2xl font-black tracking-tighter text-[#1F6F5F]">Ride<span className="text-[#6FCF97]">Deck</span></p>
          <p className="text-[#3B3B3B]/50 text-sm font-medium">© 2026 RideDeck Technologies Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
