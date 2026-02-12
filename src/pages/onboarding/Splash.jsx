import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Splash = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (user) {
                if (user.role === 'driver') navigate('/driver-dashboard');
                else if (user.role === 'admin') navigate('/admin');
                else navigate('/rider-dashboard');
            } else {
                navigate('/onboarding/language');
            }
        }, 2500);
        return () => clearTimeout(timer);
    }, [navigate, user]);

    return (
        <div className="fixed inset-0 bg-[#75C058] flex flex-col items-center justify-center text-white z-50">
            <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="flex flex-col items-center"
            >
                {/* Simple Logo Placeholder */}
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mb-4 shadow-lg text-[#75C058]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-14 h-14">
                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                </div>
                <h1 className="text-4xl font-black tracking-tighter">RideDeck</h1>
                <p className="text-sm font-medium opacity-90 mt-2">People Driven</p>
            </motion.div>
        </div>
    );
};

export default Splash;
