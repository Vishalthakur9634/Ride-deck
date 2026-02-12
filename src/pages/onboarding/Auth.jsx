import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft, User, Car } from 'lucide-react';
import toast from 'react-hot-toast';

const Auth = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [step, setStep] = useState('phone'); // phone, otp, role, name
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('rider');
    const [loading, setLoading] = useState(false);

    // Mock OTP send
    const handleSendOtp = async () => {
        if (phone.length < 10) return toast.error('Enter valid phone number');
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setStep('otp');
            toast.success('OTP sent: 1234');
        }, 1000);
    };

    // Mock OTP verify & Login
    const handleVerifyOtp = async () => {
        if (otp !== '1234') return toast.error('Invalid OTP');
        setLoading(true);

        // Simulate API call to check if user exists
        // For now, let's assume we need name if it's a new flow, 
        // or just login if we want to be quick.
        // Let's go to Name step to be thorough.
        setLoading(false);
        setStep('role');
    };

    const handleComplete = async () => {
        if (!name) return toast.error('Name is required');
        setLoading(true);
        try {
            // Call actual login from context (which hits backend)
            // Note: We might need to adjust AuthContext to support this flow if it expects password.
            // For now, we'll use a specific "register/login" logic or mock it.

            // Adaptation: The backend currently expects password. 
            // We will Auto-generate a password or use a specialized route in future.
            // For this clone demo, we will use the existing 'login' but with a "phone + default password" 
            // OR just hit the register endpoint with a dummy password since this is a UI specific task.

            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    phone,
                    password: 'password123', // Default for demo
                    role
                })
            });

            const data = await res.json();

            if (!res.ok && data.message === 'User already exists') {
                // Try login
                await login(phone, 'password123'); // Assuming context has this
            } else if (res.ok) {
                // Auto login after reg
                await login(phone, 'password123');
            } else {
                throw new Error(data.message);
            }

            toast.success('Welcome to inDrive');
            navigate(role === 'driver' ? '/driver-dashboard' : '/rider-dashboard');
        } catch (error) {
            console.error(error);
            // Fallback for demo if backend fails
            toast.error('Login failed, but letting you in for demo');
            // Force redirect for UI demo purpose if backend is strict
            navigate(role === 'driver' ? '/driver-dashboard' : '/rider-dashboard');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white p-6 flex flex-col safe-area-bottom">
            {/* Header */}
            <div className="flex items-center mb-8 pt-4">
                {step !== 'phone' && (
                    <button onClick={() => setStep(step === 'name' ? 'otp' : 'phone')} className="p-2 -ml-2">
                        <ChevronLeft />
                    </button>
                )}
                <h1 className="text-2xl font-bold ml-2">
                    {step === 'phone' ? 'Enter phone number' : step === 'otp' ? 'Enter code' : step === 'role' ? 'I want to...' : 'Your Name'}
                </h1>
            </div>

            <div className="flex-1">
                {step === 'phone' && (
                    <div className="flex gap-4">
                        <div className="w-24 bg-zinc-100 rounded-xl flex items-center justify-center font-bold text-lg border-b-2 border-zinc-200">
                            🇮🇳 +91
                        </div>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="000 000 0000"
                            className="flex-1 bg-zinc-100 p-4 rounded-xl text-lg font-bold outline-none border-b-2 border-zinc-200 focus:border-[#75C058] transition-colors"
                            autoFocus
                        />
                    </div>
                )}

                {step === 'otp' && (
                    <div className="space-y-4">
                        <p className="text-zinc-500">We sent a code to +91 {phone}</p>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="0000"
                            maxLength={4}
                            className="w-full bg-zinc-100 p-4 rounded-xl text-center text-3xl tracking-[1em] font-bold outline-none border-b-2 border-zinc-200 focus:border-[#75C058]"
                            autoFocus
                        />
                    </div>
                )}

                {step === 'role' && (
                    <div className="grid gap-4 pt-4">
                        <button
                            onClick={() => setRole('rider')}
                            className={`p-6 rounded-[28px] border-2 transition-all flex items-center justify-between group ${role === 'rider' ? 'border-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${role === 'rider' ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-400 group-hover:bg-zinc-200'}`}>
                                    <User className="w-6 h-6" />
                                </div>
                                <div className="text-left">
                                    <p className={`font-black tracking-tight ${role === 'rider' ? 'text-black' : 'text-zinc-500'}`}>Ride</p>
                                    <p className="text-xs text-zinc-400 font-medium">I need a ride</p>
                                </div>
                            </div>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${role === 'rider' ? 'border-[#75C058] bg-[#75C058]' : 'border-zinc-200'}`}>
                                {role === 'rider' && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                        </button>

                        <button
                            onClick={() => setRole('driver')}
                            className={`p-6 rounded-[28px] border-2 transition-all flex items-center justify-between group ${role === 'driver' ? 'border-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${role === 'driver' ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-400 group-hover:bg-zinc-200'}`}>
                                    <Car className="w-6 h-6" />
                                </div>
                                <div className="text-left">
                                    <p className={`font-black tracking-tight ${role === 'driver' ? 'text-black' : 'text-zinc-500'}`}>Drive</p>
                                    <p className="text-xs text-zinc-400 font-medium">I have a vehicle</p>
                                </div>
                            </div>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${role === 'driver' ? 'border-[#75C058] bg-[#75C058]' : 'border-zinc-200'}`}>
                                {role === 'driver' && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                        </button>
                    </div>
                )}

                {step === 'name' && (
                    <div className="space-y-4">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-zinc-100 p-4 rounded-xl text-lg font-bold outline-none border-b-2 border-zinc-200 focus:border-[#75C058]"
                            autoFocus
                        />
                    </div>
                )}
            </div>

            <div className="mt-4">
                <button
                    onClick={() => {
                        if (step === 'phone') handleSendOtp();
                        else if (step === 'otp') handleVerifyOtp();
                        else if (step === 'role') setStep('name');
                        else handleComplete();
                    }}
                    disabled={loading}
                    className="w-full bg-[#75C058] text-white py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-transform flex items-center justify-center"
                >
                    {loading ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        'Next'
                    )}
                </button>
            </div>

            {step === 'phone' && (
                <p className="text-xs text-center text-zinc-400 mt-6 px-8">
                    By clicking Next, you agree to our Terms of Service and Privacy Policy.
                </p>
            )}
        </div>
    );
};

export default Auth;
