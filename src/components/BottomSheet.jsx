import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { User, X, Star } from 'lucide-react';

const BottomSheet = ({ isOpen, onClose, title, children, snapPoints = ['90%'] }) => {
    const { user } = useAuth();

    // Close on Escape key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-[#3B3B3B]/40 z-40 backdrop-blur-[2px]"
                    />

                    {/* Sheet */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 bg-[#F0E9B6]/95 backdrop-blur-2xl z-50 rounded-t-[32px] shadow-[0_-20px_50px_rgba(31,111,95,0.1)] max-h-[92vh] flex flex-col items-center border-t border-[#1F6F5F]/10 pointer-events-auto"
                        drag="y"
                        dragConstraints={{ top: 0 }}
                        dragElastic={0.05}
                        onDragEnd={(e, info) => {
                            if (info.offset.y > 100) {
                                onClose();
                            }
                        }}
                    >
                        {/* Header / Profile Section */}
                        <div className="relative overflow-hidden bg-[#3B3B3B] p-8 text-[#F0E9B6] pt-16 w-full rounded-t-[32px]">
                            {/* Decorative Mesh */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#1F6F5F]/20 rounded-full blur-3xl" />

                            <div className="relative z-10 flex items-start justify-between mb-6">
                                <div className="w-20 h-20 bg-[#F0E9B6] rounded-3xl flex items-center justify-center text-[#1F6F5F] font-black text-3xl shadow-xl border-4 border-white/10 overflow-hidden">
                                    {user?.name?.[0] || <User />}
                                </div>
                                <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                                    <X className="w-6 h-6 text-white" />
                                </button>
                            </div>

                            <div className="relative z-10">
                                <h2 className="text-2xl font-black truncate tracking-tight">{user?.name || 'Guest User'}</h2>
                                <div className="flex items-center gap-3 mt-2">
                                    <div className="bg-[#1F6F5F] px-3 py-1 rounded-xl flex items-center gap-1 shadow-lg shadow-[#1F6F5F]/20">
                                        <Star className="w-3.5 h-3.5 fill-[#F0E9B6] text-[#F0E9B6]" />
                                        <span className="text-sm font-black">5.0</span>
                                    </div>
                                    <span className="text-sm text-[#F0E9B6]/40 font-bold">+91 {user?.phone || 'XXXXXXXXXX'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="w-full overflow-y-auto no-scrollbar px-6 pb-8 safe-area-bottom">
                            {children}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default BottomSheet;
