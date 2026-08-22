import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Lock, Car, Shield, ArrowRight, AlertCircle, Home, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    role: 'rider',
    vehicleType: 'bike',
    vehicleNumber: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    try {
      const result = await signup(formData);
      if (result.success) {
        toast.success('Account created successfully!');
        if (formData.role === 'driver') {
          navigate('/driver-dashboard');
        } else {
          navigate('/rider-dashboard');
        }
      } else {
        setErrorMsg(result.message || 'Signup failed');
      }
    } catch (error) {
      setErrorMsg('Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-[#F0E9B6] overflow-hidden flex items-center justify-center font-sans py-12 px-4 selection:bg-[#1F6F5F]/30 selection:text-[#3B3B3B]">
      
      {/* Background Animated Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#6FCF97]/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#1F6F5F]/10 rounded-full blur-[100px]" />
      </div>

      {/* Navigation Helper */}
      <button onClick={() => navigate('/')} className="absolute top-8 left-8 z-50 text-[#3B3B3B]/50 hover:text-[#1F6F5F] transition-colors flex items-center gap-2 font-bold text-sm">
        <Home className="w-4 h-4" /> Back to Home
      </button>

      <div className="w-full max-w-6xl mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
        
        {/* Left Side: Branding */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-3 bg-[#1F6F5F]/5 border border-[#1F6F5F]/10 px-5 py-2 rounded-full text-[#1F6F5F]/80 text-sm font-bold backdrop-blur-md">
              <StarIcon className="w-4 h-4 text-[#6FCF97]" />
              Join the Revolution
            </div>
            <h1 className="text-6xl lg:text-7xl font-black text-[#1F6F5F] leading-[1.05] tracking-tight">
              Start Your <br />
              <span className="text-[#6FCF97]">Journey.</span>
            </h1>
            <p className="text-xl text-[#3B3B3B]/70 font-medium max-w-md leading-relaxed">
              Create an account to ride or drive. Experience the most transparent platform ever built.
            </p>
            
            <div className="pt-8 space-y-4">
              {[
                { title: 'Zero Algorithms', desc: 'You negotiate the fare directly.' },
                { title: '100% Transparency', desc: 'No hidden fees or unexpected surges.' },
                { title: 'Instant Payouts', desc: 'Drivers get paid directly to their wallets.' }
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#1F6F5F]/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#1F6F5F]" />
                  </div>
                  <div>
                    <h4 className="text-[#1F6F5F] font-bold">{feature.title}</h4>
                    <p className="text-[#3B3B3B]/50 text-sm">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Side: Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full lg:w-1/2 max-w-md mx-auto"
        >
          <div className="bg-white/30 backdrop-blur-2xl border border-white/40 p-8 sm:p-10 rounded-[32px] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent via-[#1F6F5F]/30 to-transparent" />
            
            <div className="mb-8">
              <h2 className="text-3xl lg:text-4xl font-black text-[#1F6F5F] tracking-tight">Create Account</h2>
              <p className="text-[#3B3B3B]/60 mt-2">Join thousands of riders and drivers</p>
            </div>

            {/* Role Selection Tabs */}
            <div className="flex gap-3 p-1.5 bg-white/40 border border-white/10 rounded-2xl mb-8">
              <button
                onClick={() => { setFormData({ ...formData, role: 'rider' }); setErrorMsg(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all ${
                  formData.role === 'rider' 
                    ? 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg' 
                    : 'text-[#3B3B3B]/50 hover:text-[#1F6F5F] hover:bg-white/20'
                }`}
              >
                <User className="w-4 h-4" /> Rider
              </button>
              <button
                onClick={() => { setFormData({ ...formData, role: 'driver' }); setErrorMsg(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all ${
                  formData.role === 'driver' 
                    ? 'bg-[#1F6F5F] text-[#F0E9B6] shadow-lg' 
                    : 'text-[#3B3B3B]/50 hover:text-[#1F6F5F] hover:bg-white/20'
                }`}
              >
                <Car className="w-4 h-4" /> Driver
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="space-y-1.5 group">
                <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B3B3B]/30 group-focus-within:text-[#1F6F5F] transition-colors" />
                  <input
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-white/40 border border-white/60 focus:border-[#1F6F5F]/30 text-[#3B3B3B] px-5 py-4 pl-14 rounded-2xl text-base font-medium outline-none transition-all placeholder:text-[#3B3B3B]/30 focus:bg-white/60"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B3B3B]/30 group-focus-within:text-[#1F6F5F] transition-colors" />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full bg-white/40 border ${errorMsg.toLowerCase().includes('phone') || errorMsg.toLowerCase().includes('user already exists') ? 'border-rose-500/50 focus:border-rose-500' : 'border-white/60 focus:border-[#1F6F5F]/30'} text-[#3B3B3B] px-5 py-4 pl-14 rounded-2xl text-base font-medium outline-none transition-all placeholder:text-[#3B3B3B]/30 focus:bg-white/60`}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B3B3B]/30 group-focus-within:text-[#1F6F5F] transition-colors" />
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-white/40 border border-white/60 focus:border-[#1F6F5F]/30 text-[#3B3B3B] px-5 py-4 pl-14 rounded-2xl text-base font-medium outline-none transition-all placeholder:text-[#3B3B3B]/30 focus:bg-white/60"
                    required
                  />
                </div>
              </div>

              <AnimatePresence>
                {formData.role === 'driver' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden pt-2"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 group">
                        <label className="text-[10px] font-black text-[#1F6F5F] uppercase tracking-widest ml-1">Vehicle Type</label>
                        <div className="relative">
                          <Car className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1F6F5F]/40" />
                          <select
                            name="vehicleType"
                            value={formData.vehicleType}
                            onChange={handleChange}
                            className="w-full bg-[#1F6F5F]/5 border border-[#1F6F5F]/20 focus:border-[#1F6F5F] text-[#1F6F5F] px-4 py-3.5 pl-11 rounded-xl text-sm font-bold outline-none transition-all appearance-none cursor-pointer"
                          >
                            <option value="bike" className="bg-[#F0E9B6] text-[#1F6F5F]">Bike</option>
                            <option value="auto" className="bg-[#F0E9B6] text-[#1F6F5F]">Auto</option>
                            <option value="cab" className="bg-[#F0E9B6] text-[#1F6F5F]">Cab</option>
                            <option value="premier" className="bg-[#F0E9B6] text-[#1F6F5F]">Premier</option>
                          </select>
                        </div>
                      </div>
                      <div className="space-y-1.5 group">
                        <label className="text-[10px] font-black text-[#1F6F5F] uppercase tracking-widest ml-1">Plate Number</label>
                        <div className="relative">
                          <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1F6F5F]/40" />
                          <input
                            type="text"
                            name="vehicleNumber"
                            placeholder="DL 1C 1234"
                            value={formData.vehicleNumber}
                            onChange={handleChange}
                            className="w-full bg-[#1F6F5F]/5 border border-[#1F6F5F]/20 focus:border-[#1F6F5F] text-[#1F6F5F] px-4 py-3.5 pl-11 rounded-xl text-sm font-bold outline-none transition-all placeholder:text-[#1F6F5F]/20 uppercase"
                            required={formData.role === 'driver'}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1F6F5F] text-[#F0E9B6] py-4 rounded-2xl text-lg font-black hover:bg-[#164f43] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6"
              >
                {loading ? (
                  <div className="h-6 w-6 border-2 border-[#F0E9B6] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Create Account <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center border-t border-[#1F6F5F]/10 pt-6">
              <p className="text-[#3B3B3B]/50 font-medium text-sm">
                Already have an account? {' '}
                <Link to="/login" className="text-[#1F6F5F] font-bold hover:text-[#164f43] transition-colors underline decoration-[#1F6F5F]/20 underline-offset-4 hover:decoration-[#1F6F5F]">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const StarIcon = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
  </svg>
);

export default Signup;
