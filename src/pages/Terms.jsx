import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Shield, Gavel, Scale } from 'lucide-react';

const Terms = () => {
    return (
        <div className="pt-32 pb-24 bg-[#F0E9B6] min-h-screen">
            <div className="max-w-4xl mx-auto px-6 lg:px-12">
                <header className="mb-16 space-y-6">
                    <div className="w-16 h-16 bg-[#1F6F5F] text-[#F0E9B6] rounded-2xl flex items-center justify-center shadow-lg border border-[#F0E9B6]/10">
                        <FileText className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-5xl font-black text-[#3B3B3B] tracking-tight">Terms of <span className="text-[#1F6F5F]">Service</span></h1>
                        <p className="text-sm text-[#3B3B3B]/40 font-black uppercase tracking-[0.2em] mt-2">Last updated: February 10, 2026</p>
                    </div>
                </header>

                <div className="bg-white/40 rounded-[3rem] p-10 lg:p-16 shadow-xl border border-[#1F6F5F]/10 space-y-12">
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <Gavel className="w-6 h-6 text-[#1F6F5F]/40" />
                            1. Acceptance of Terms
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            By accessing or using the RideDeck platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <Scale className="w-6 h-6 text-[#1F6F5F]/40" />
                            2. User Eligibility
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            You must be at least 18 years of age to create an account on RideDeck. By using the service, you represent and warrant that you meet this age requirement and have the legal capacity to enter into this agreement.
                        </p>
                    </section>

                    <section className="space-y-6 border-t border-[#1F6F5F]/10 pt-12">
                        <h2 className="text-2xl font-black text-[#3B3B3B] flex items-center gap-3">
                            <Shield className="w-6 h-6 text-[#1F6F5F]/40" />
                            3. Safety & Conduct
                        </h2>
                        <p className="text-[#3B3B3B]/60 font-medium leading-[1.8]">
                            RideDeck maintains strict community guidelines. Users are expected to treat each other with respect. Any form of harassment, discrimination, or illegal activity will result in immediate termination of your account.
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-[#3B3B3B]/60 font-black text-sm uppercase tracking-wider">
                            <li>Verified identity is required for all users.</li>
                            <li>Drivers must maintain valid insurance and licenses.</li>
                            <li>Riders must provide accurate location and payment data.</li>
                        </ul>
                    </section>

                    <section className="bg-[#3B3B3B] rounded-[2rem] p-10 text-[#F0E9B6] shadow-2xl border border-[#F0E9B6]/10">
                        <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-[#6FCF97]">Legal Inquiries</h3>
                        <p className="text-[#F0E9B6]/40 mb-8 font-medium">If you have any questions regarding these terms, please reach out to our legal department.</p>
                        <a href="mailto:legal@ridedeck.com" className="text-[#6FCF97] font-black hover:underline underline-offset-8 transition-all">legal@ridedeck.com</a>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Terms;
