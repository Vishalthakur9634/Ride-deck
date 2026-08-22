import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, ShieldCheck, Database } from 'lucide-react';

const Privacy = () => {
    return (
        <div className="pt-32 pb-24 bg-[#F0E9B6] min-h-screen">
            <div className="max-w-4xl mx-auto px-6 lg:px-12">
                <header className="mb-16 space-y-6">
                    <div className="w-16 h-16 bg-[#1F6F5F] text-[#F0E9B6] rounded-2xl flex items-center justify-center shadow-lg border border-[#F0E9B6]/10">
                        <Lock className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-5xl font-black text-[#3B3B3B] tracking-tight">Privacy <span className="text-[#1F6F5F]">Policy</span></h1>
                        <p className="text-sm text-[#3B3B3B]/40 font-black uppercase tracking-[0.2em] mt-2">Last updated: February 10, 2026</p>
                    </div>
                </header>

                <div className="bg-white/40 rounded-[3rem] p-10 lg:p-16 shadow-xl border border-[#1F6F5F]/10 space-y-12">
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <Eye className="w-6 h-6 text-[#1F6F5F]" />
                            1. Information We Collect
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            We collect information to provide better services to all our users. This includes your name, phone number, location data, and payment details. We use this data only to facilitate rides and ensure safety.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <Database className="w-6 h-6 text-[#1F6F5F]" />
                            2. Data Storage & Security
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            Your data is stored securely using industry-standard encryption. We never sell your personal information to third parties. Our servers are located in secure data centers with limited access.
                        </p>
                    </section>

                    <section className="space-y-6 border-t border-[#1F6F5F]/10 pt-12">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <ShieldCheck className="w-6 h-6 text-[#1F6F5F]" />
                            3. Location Services
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            RideDeck requires access to your real-time location to function correctly. This is used to match you with nearby drivers or riders and to provide live tracking during trips.
                        </p>
                        <div className="p-6 bg-[#F0E9B6]/40 rounded-2xl border border-[#1F6F5F]/10">
                            <p className="text-sm font-black text-[#3B3B3B]/40">
                                <span className="text-[#1F6F5F]">Note:</span> You can manage location permissions in your device settings at any time, but disabling them will limit app functionality.
                            </p>
                        </div>
                    </section>

                    <section className="bg-[#3B3B3B] rounded-[2.5rem] p-12 text-[#F0E9B6] text-center shadow-2xl border border-[#F0E9B6]/10">
                        <h3 className="text-2xl font-black mb-4 uppercase tracking-widest text-[#6FCF97]">Privacy Concerns?</h3>
                        <p className="text-[#F0E9B6]/40 mb-8 font-medium">We take your privacy seriously. Reach out if you have any questions or data requests.</p>
                        <a href="mailto:privacy@ridedeck.com" className="bg-[#1F6F5F] px-10 py-4 rounded-2xl font-black text-[#F0E9B6] hover:bg-[#164f43] transition-all inline-block shadow-xl">Contact Privacy Team</a>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Privacy;
