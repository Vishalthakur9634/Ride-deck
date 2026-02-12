import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

const slides = [
    {
        id: 1,
        title: "Offer your fare",
        desc: "You decide how much you want to pay for your ride. No specialized algorithms or hidden fees.",
        image: "https://cdn-icons-png.flaticon.com/512/2040/2040520.png" // Placeholder
    },
    {
        id: 2,
        title: "Choose your driver",
        desc: "Select the best driver based on their rating, car model, and arrival time.",
        image: "https://cdn-icons-png.flaticon.com/512/5385/5385906.png"
    },
    {
        id: 3,
        title: "Safety first",
        desc: "Share your trip details with loved ones and access emergency assistance anytime.",
        image: "https://cdn-icons-png.flaticon.com/512/1161/1161388.png"
    }
];

const IntroSlides = () => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            navigate('/onboarding/auth');
        }
    };

    return (
        <div className="min-h-screen bg-[#F2F2F2] flex flex-col justify-between p-6 safe-area-bottom">
            <div className="flex justify-end pt-8">
                <button onClick={() => navigate('/onboarding/auth')} className="text-[#75C058] font-bold text-sm">
                    Skip
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center -mt-20">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={slides[currentIndex].id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                        className="text-center w-full max-w-sm"
                    >
                        <img
                            src={slides[currentIndex].image}
                            alt="Intro"
                            className="w-48 h-48 mx-auto mb-10 object-contain drop-shadow-xl"
                        />
                        <h2 className="text-3xl font-black mb-4 text-[#1D1D1D] tracking-tight">{slides[currentIndex].title}</h2>
                        <p className="text-[#8E8E8E] text-lg leading-relaxed">{slides[currentIndex].desc}</p>
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex items-center justify-between mt-8">
                {/* Indicators */}
                <div className="flex gap-2">
                    {slides.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-[#75C058]' : 'w-2 bg-zinc-300'
                                }`}
                        />
                    ))}
                </div>

                <button
                    onClick={handleNext}
                    className="w-14 h-14 bg-[#75C058] rounded-full flex items-center justify-center text-white shadow-lg shadow-[#75C058]/30 active:scale-90 transition-all"
                >
                    <ChevronRight strokeWidth={3} />
                </button>
            </div>
        </div>
    );
};

export default IntroSlides;
