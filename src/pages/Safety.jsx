import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ShieldCheck, Phone, MapPin, Users, Heart, AlertTriangle, CheckCircle } from 'lucide-react';

const Safety = () => {
    const safetyFeatures = [
        {
            title: 'Real-time Tracking',
            desc: 'All rides are tracked in real-time. Share your ride status with friends and family.',
            icon: MapPin,
        },
        {
            title: 'Verified Drivers',
            desc: 'Every driver undergoes a rigorous background check and document verification process.',
            icon: ShieldCheck,
        },
        {
            title: '24/7 Support',
            desc: 'Our dedicated safety team is available around the clock to assist you in any situation.',
            icon: Phone,
        },
        {
            title: 'In-app SOS',
            desc: 'An emergency button is always available in the app to notify local authorities and our team.',
            icon: AlertTriangle,
        }
    ];

    return (
        <div className="pt-32 pb-24 bg-[#F0E9B6] min-h-screen">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
                <header className="mb-20 text-center space-y-6">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-20 h-20 bg-[#1F6F5F]/10 text-[#1F6F5F] rounded-3xl flex items-center justify-center mx-auto shadow-sm border border-[#1F6F5F]/10"
                    >
                        <Shield className="w-10 h-10" />
                    </motion.div>
                    <h1 className="text-5xl lg:text-6xl font-black text-[#3B3B3B] tracking-tight">Your safety is our <br /><span className="text-[#1F6F5F]">absolute priority.</span></h1>
                    <p className="text-xl text-[#3B3B3B]/60 font-medium max-w-2xl mx-auto leading-relaxed">
                        At RideDeck, we believe everyone deserves a safe and reliable ride. We've built safety into every step of the journey, from background checks to real-time trip monitoring.
                    </p>
                </header>

                <section className="grid md:grid-cols-2 gap-8 mb-24">
                    {safetyFeatures.map((feature, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5 }}
                            className="p-10 bg-white/40 rounded-[3rem] border border-[#1F6F5F]/10 space-y-6 shadow-sm"
                        >
                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-[#1F6F5F]/5">
                                <feature.icon className="w-7 h-7 text-[#1F6F5F]" />
                            </div>
                            <h3 className="text-2xl font-black text-[#3B3B3B]">{feature.title}</h3>
                            <p className="text-lg text-[#3B3B3B]/60 font-medium leading-relaxed">{feature.desc}</p>
                        </motion.div>
                    ))}
                </section>

                <section className="bg-[#3B3B3B] text-[#F0E9B6] rounded-[4rem] p-12 lg:p-24 overflow-hidden relative shadow-2xl border border-[#F0E9B6]/10">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-[#1F6F5F]/20 blur-[120px]" />
                    <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8">
                            <h2 className="text-4xl lg:text-6xl font-black leading-tight tracking-tighter">Community <br />Guidelines</h2>
                            <p className="text-xl text-[#F0E9B6]/40 font-medium leading-relaxed">
                                Respect is a two-way street. We maintain a high standard of behavior for both riders and drivers to ensure a positive experience for everyone.
                            </p>
                            <ul className="space-y-4">
                                {['Respect each other', 'Keep it clean', 'Follow the law', 'Report concerns'].map((item, idx) => (
                                    <li key={idx} className="flex items-center gap-3 font-black text-lg">
                                        <CheckCircle className="w-6 h-6 text-[#6FCF97]" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-[#F0E9B6]/5 rounded-[3rem] p-10 border border-[#F0E9B6]/10 shadow-2xl backdrop-blur-xl">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-[#1F6F5F] rounded-full flex items-center justify-center shadow-xl">
                                    <Heart className="w-6 h-6 text-[#F0E9B6]" />
                                </div>
                                <h4 className="text-xl font-black text-[#F0E9B6]">Safety Commitment</h4>
                            </div>
                            <p className="text-[#F0E9B6]/60 font-medium leading-relaxed italic text-lg">
                                "We are committed to continuous improvement. We listen to feedback, learn from every trip, and innovate new features to keep our community safe."
                            </p>
                            <p className="mt-8 text-xs font-black text-[#6FCF97] uppercase tracking-[0.25em]">— RideDeck Safety Team</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Safety;
