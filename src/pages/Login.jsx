import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Phone, Lock, AlertCircle, Home } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    try {
      const result = await login(phone, password);
      if (result.success) {
        toast.success('Welcome back!');
        if (result.user.role === 'driver') {
          navigate('/driver-dashboard');
        } else if (result.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/rider-dashboard');
        }
      } else {
        setErrorMsg(result.message || 'Invalid credentials');
      }
    } catch (error) {
      setErrorMsg('Login failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-[#F0E9B6] overflow-hidden flex items-center justify-center font-sans selection:bg-[#1F6F5F]/30 selection:text-[#3B3B3B]">
      
      {/* Background Animated Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#1F6F5F]/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#6FCF97]/10 rounded-full blur-[100px]" />
      </div>

      {/* Navigation Helper */}
      <button onClick={() => navigate('/')} className="absolute top-8 left-8 z-50 text-[#3B3B3B]/50 hover:text-[#1F6F5F] transition-colors flex items-center gap-2 font-bold text-sm">
        <Home className="w-4 h-4" /> Back to Home
      </button>

      {/* Main Content */}
      <div className="w-full max-w-6xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col lg:flex-row items-center gap-16">
        
        {/* Left Side: Branding */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-3 bg-[#1F6F5F]/5 border border-[#1F6F5F]/10 px-5 py-2 rounded-full text-[#1F6F5F]/80 text-sm font-bold backdrop-blur-md">
              <div className="w-2 h-2 bg-[#6FCF97] rounded-full animate-pulse" />
              Driver & Rider Portal
            </div>
            <h1 className="text-6xl lg:text-7xl font-black text-[#1F6F5F] leading-[1.05] tracking-tight">
              Welcome <br />
              <span className="text-[#6FCF97]">Back.</span>
            </h1>
            <p className="text-xl text-[#3B3B3B]/70 font-medium max-w-md leading-relaxed">
              Log in to your account to continue your journey with RideDeck.
            </p>
          </motion.div>
        </div>

        {/* Right Side: Glassmorphic Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full lg:w-1/2 max-w-md mx-auto"
        >
          <div className="bg-white/30 backdrop-blur-2xl border border-white/40 p-8 sm:p-10 rounded-[32px] shadow-2xl relative overflow-hidden">
            
            {/* Inner Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent via-[#1F6F5F]/30 to-transparent" />
            
            <div className="mb-8 lg:hidden text-center">
              <h2 className="text-4xl font-black text-[#1F6F5F] tracking-tight">Login</h2>
              <p className="text-[#3B3B3B]/60 mt-2">Continue your journey</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              <AnimatePresence>
                {errorMsg && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-rose-500/10 border border-rose-500/20 text-rose-600 p-4 rounded-2xl text-sm font-bold flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{errorMsg}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2 group">
                <label className="text-xs font-black text-[#3B3B3B]/50 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B3B3B]/30 group-focus-within:text-[#1F6F5F] transition-colors" />
                  <input
                    type="tel"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setErrorMsg(''); }}
                    className="w-full bg-white/50 border border-white/60 focus:border-[#1F6F5F]/30 text-[#3B3B3B] px-5 py-4 pl-14 rounded-2xl text-lg font-medium outline-none transition-all placeholder:text-[#3B3B3B]/30 focus:bg-white/80"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2 group">
                <label className="text-xs font-black text-[#3B3B3B]/50 uppercase tracking-widest ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B3B3B]/30 group-focus-within:text-[#1F6F5F] transition-colors" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrorMsg(''); }}
                    className="w-full bg-white/50 border border-white/60 focus:border-[#1F6F5F]/30 text-[#3B3B3B] px-5 py-4 pl-14 rounded-2xl text-lg font-medium outline-none transition-all placeholder:text-[#3B3B3B]/30 focus:bg-white/80"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1F6F5F] text-[#F0E9B6] py-4 rounded-2xl text-lg font-black hover:bg-[#164f43] hover:shadow-[0_0_20px_rgba(31,111,95,0.2)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <div className="h-6 w-6 border-2 border-[#F0E9B6] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-[#3B3B3B]/60 font-medium">
                Don't have an account? {' '}
                <Link to="/signup" className="text-[#1F6F5F] font-bold hover:text-[#164f43] transition-colors underline decoration-[#1F6F5F]/30 underline-offset-4 hover:decoration-[#1F6F5F]">
                  Create one now
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
