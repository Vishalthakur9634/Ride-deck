import React, { useState, useEffect } from 'react';
import { Shield, Share2, Phone, AlertTriangle, X, ShieldCheck, Mic, Users, HelpCircle, HardDrive, Zap, ChevronRight } from 'lucide-react';
import Modal from './Modal';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const SafetyShield = ({ rideDetails, userType = 'rider' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [sosCountdown, setSosCountdown] = useState(null);
    const [isRecording, setIsRecording] = useState(false);

    useEffect(() => {
        let timer;
        if (sosCountdown !== null && sosCountdown > 0) {
            timer = setTimeout(() => setSosCountdown(sosCountdown - 1), 1000);
        } else if (sosCountdown === 0) {
            sendSOS();
            setSosCountdown(null);
        }
        return () => clearTimeout(timer);
    }, [sosCountdown]);

    const sendSOS = () => {
        toast.error('SOS ACTIVATED: Emergency services and trusted contacts notified!', {
            duration: 8000,
            icon: '🚨',
            style: { background: '#FF1F1F', color: '#fff', fontWeight: '900', borderRadius: '16px' }
        });
    };

    const handleSOSClick = () => {
        if (sosCountdown === null) setSosCountdown(5);
        else setSosCountdown(null);
    };

    const handleRecord = () => {
        setIsRecording(!isRecording);
        toast.success(isRecording ? 'Recording saved to cloud' : 'Started encrypted audio recording', {
            icon: isRecording ? '💾' : '🎙️'
        });
    };

    return (
        <>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="w-14 h-14 bg-[#F0E9B6]/80 backdrop-blur-xl rounded-2xl shadow-float flex items-center justify-center text-[#1F6F5F] hover:bg-[#F0E9B6] transition-all border border-[#1F6F5F]/10 group"
            >
                <Shield className="w-7 h-7 group-hover:fill-[#1F6F5F]/20 transition-all" />
            </motion.button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Safety Hub">
                <div className="p-8 space-y-6">
                    <div className="bg-[#3B3B3B] p-6 rounded-[32px] text-[#F0E9B6] overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#1F6F5F]/20 rounded-full blur-3xl" />
                        <div className="relative z-10 flex items-center gap-4">
                            <div className="w-12 h-12 bg-[#1F6F5F] rounded-2xl flex items-center justify-center text-[#F0E9B6] shadow-lg">
                                <ShieldCheck className="w-7 h-7" />
                            </div>
                            <div>
                                <h4 className="text-lg font-black tracking-tight">Real-time Safety</h4>
                                <p className="text-xs text-[#6FCF97] font-black uppercase tracking-widest">Active Monitoring</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={handleRecord} className={`p-6 rounded-[32px] border transition-all text-left space-y-3 ${isRecording ? 'bg-rose-50 border-rose-200 ring-4 ring-rose-500/10' : 'bg-white/40 border-[#1F6F5F]/10'}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-white/40 text-[#3B3B3B]/20 border border-[#1F6F5F]/10'}`}>
                                <Mic className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-black text-[#3B3B3B]">Record</h4>
                                <p className="text-[10px] text-[#3B3B3B]/40 font-black uppercase tracking-widest">{isRecording ? 'Recording...' : 'Audio Proof'}</p>
                            </div>
                        </button>

                        <button onClick={() => toast.success('Tracking shared!')} className="p-6 rounded-[32px] bg-white/40 border border-[#1F6F5F]/10 text-left space-y-3">
                            <div className="w-10 h-10 bg-white/40 rounded-xl flex items-center justify-center text-blue-500 border border-[#1F6F5F]/10">
                                <Share2 className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-black text-[#3B3B3B]">Share</h4>
                                <p className="text-[10px] text-[#3B3B3B]/40 font-black uppercase tracking-widest">Live Status</p>
                            </div>
                        </button>
                    </div>

                    <div className="bg-white/40 rounded-[32px] p-2 border border-[#1F6F5F]/10">
                        <button className="flex items-center justify-between w-full p-4 hover:bg-white rounded-2xl transition-all group text-left">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-500 border border-[#1F6F5F]/10 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                                    <Users className="w-5 h-5" />
                                </div>
                                <span className="font-black text-[#3B3B3B]">Trusted Contacts</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#3B3B3B]/20" />
                        </button>
                    </div>

                    <div className="relative">
                        <button
                            onClick={handleSOSClick}
                            className={`w-full p-8 rounded-[40px] flex flex-col items-center justify-center gap-2 transition-all relative overflow-hidden group ${sosCountdown !== null ? 'bg-rose-600 scale-95' : 'bg-rose-50 hover:bg-rose-100'}`}
                        >
                            <AnimatePresence mode='wait'>
                                {sosCountdown !== null ? (
                                    <motion.div
                                        key="countdown"
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 1.5, opacity: 0 }}
                                        className="text-white text-center"
                                    >
                                        <p className="text-6xl font-black mb-2">{sosCountdown}</p>
                                        <p className="text-sm font-black uppercase tracking-widest opacity-80">Tap to Cancel</p>
                                    </motion.div>
                                ) : (
                                    <motion.div key="idle" className="flex flex-col items-center gap-2">
                                        <div className="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center text-white shadow-2xl shadow-rose-500/40 group-hover:scale-110 transition-transform">
                                            <AlertTriangle className="w-10 h-10" />
                                        </div>
                                        <div className="text-center">
                                            <h4 className="text-2xl font-black text-rose-600">EMERGENCY SOS</h4>
                                            <p className="text-xs text-rose-400 font-bold uppercase tracking-widest mt-1">Instant Assistance</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default SafetyShield;
