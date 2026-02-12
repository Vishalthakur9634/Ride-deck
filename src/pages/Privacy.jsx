import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, ShieldCheck, Database } from 'lucide-react';

const Privacy = () => {
    return (
        <div className="pt-32 pb-24 bg-zinc-50 min-h-screen">
            <div className="max-w-4xl mx-auto px-6 lg:px-12">
                <header className="mb-16 space-y-4">
                    <div className="w-16 h-16 bg-[#75C058] text-white rounded-2xl flex items-center justify-center shadow-lg">
                        <Lock className="w-8 h-8" />
                    </div>
                    <h1 className="text-5xl font-black text-black tracking-tight">Privacy Policy</h1>
                    <p className="text-lg text-zinc-500 font-medium">Last updated: February 10, 2026</p>
                </header>

                <div className="bg-white rounded-[3rem] p-10 lg:p-16 shadow-xl shadow-black/5 space-y-12">
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <Eye className="w-6 h-6 text-[#75C058]" />
                            1. Information We Collect
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            We collect information to provide better services to all our users. This includes your name, phone number, location data, and payment details. We use this data only to facilitate rides and ensure safety.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <Database className="w-6 h-6 text-[#75C058]" />
                            2. Data Storage & Security
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            Your data is stored securely using industry-standard encryption. We never sell your personal information to third parties. Our servers are located in secure data centers with limited access.
                        </p>
                    </section>

                    <section className="space-y-6 border-t border-zinc-100 pt-12">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <ShieldCheck className="w-6 h-6 text-[#75C058]" />
                            3. Location Services
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            RideDeck requires access to your real-time location to function correctly. This is used to match you with nearby drivers or riders and to provide live tracking during trips.
                        </p>
                        <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100">
                            <p className="text-sm font-bold text-zinc-500">
                                <span className="text-black">Note:</span> You can manage location permissions in your device settings at any time, but disabling them will limit app functionality.
                            </p>
                        </div>
                    </section>

                    <section className="bg-black rounded-[2rem] p-10 text-white text-center">
                        <h3 className="text-xl font-bold mb-4">Privacy Concerns?</h3>
                        <p className="text-zinc-400 mb-8 font-medium">We take your privacy seriously. Reach out if you have any questions.</p>
                        <a href="mailto:privacy@ridedeck.com" className="bg-[#75C058] px-8 py-3 rounded-full font-black text-white hover:bg-[#63A348] transition-all inline-block">Contact Privacy Team</a>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Privacy;
