import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Shield, Gavel, Scale } from 'lucide-react';

const Terms = () => {
    return (
        <div className="pt-32 pb-24 bg-zinc-50 min-h-screen">
            <div className="max-w-4xl mx-auto px-6 lg:px-12">
                <header className="mb-16 space-y-4">
                    <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center shadow-lg">
                        <FileText className="w-8 h-8" />
                    </div>
                    <h1 className="text-5xl font-black text-black tracking-tight">Terms of Service</h1>
                    <p className="text-lg text-zinc-500 font-medium">Last updated: February 10, 2026</p>
                </header>

                <div className="bg-white rounded-[3rem] p-10 lg:p-16 shadow-xl shadow-black/5 space-y-12">
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <Gavel className="w-6 h-6 text-zinc-400" />
                            1. Acceptance of Terms
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            By accessing or using the RideDeck platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <Scale className="w-6 h-6 text-zinc-400" />
                            2. User Eligibility
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            You must be at least 18 years of age to create an account on RideDeck. By using the service, you represent and warrant that you meet this age requirement and have the legal capacity to enter into this agreement.
                        </p>
                    </section>

                    <section className="space-y-6 border-t border-zinc-100 pt-12">
                        <h2 className="text-2xl font-black text-black flex items-center gap-3">
                            <Shield className="w-6 h-6 text-zinc-400" />
                            3. Safety & Conduct
                        </h2>
                        <p className="text-zinc-600 font-medium leading-[1.8]">
                            RideDeck maintains strict community guidelines. Users are expected to treat each other with respect. Any form of harassment, discrimination, or illegal activity will result in immediate termination of your account.
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-600 font-medium">
                            <li>Verified identity is required for all users.</li>
                            <li>Drivers must maintain valid insurance and licenses.</li>
                            <li>Riders must provide accurate location and payment data.</li>
                        </ul>
                    </section>

                    <section className="bg-zinc-900 rounded-[2rem] p-10 text-white">
                        <h3 className="text-xl font-bold mb-4">Contact Legal Team</h3>
                        <p className="text-zinc-400 mb-8 font-medium">If you have any questions regarding these terms, please reach out to our legal department.</p>
                        <a href="mailto:legal@ridedeck.com" className="text-[#75C058] font-black hover:underline underline-offset-8">legal@ridedeck.com</a>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Terms;
