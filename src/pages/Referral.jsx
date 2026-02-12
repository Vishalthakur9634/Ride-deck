import React, { useState } from 'react';
import { ArrowLeft, Gift, Copy, Share2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Referral = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth(); // Assuming refreshUser exists to update local balance/state
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  // If user doesn't have a code in context yet (legacy users), assume it behaves gracefully or we fetch it.
  const myCode = user?.referralCode || 'LOADING...';

  const handleCopy = () => {
    navigator.clipboard.writeText(myCode);
    toast.success('Referral code copied!');
  };

  const handleApplyCode = async () => {
    if (!referralCode) return toast.error('Enter a code');
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/users/apply-referral`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ code: referralCode })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(data.message);
        setReferralCode('');
        // Optionally refresh user data to show updated balance
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to apply code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      {/* Header */}
      <div className="bg-white p-4 flex items-center shadow-sm sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold ml-2">Refer & Earn</h1>
      </div>

      <div className="p-6 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <Gift className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Invite Friends, Get ₹50</h2>
          <p className="text-gray-500 max-w-xs mx-auto">
            Share your code with friends. When they sign up using your code, you both get ₹50 free credit!
          </p>
        </div>

        {/* My Code Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-dashed border-green-300">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-2 text-center">Your Referral Code</div>
          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200">
            <span className="text-2xl font-mono font-bold text-gray-800 tracking-widest">{myCode}</span>
            <button onClick={handleCopy} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-green-600">
              <Copy className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Join RideDeck!',
                  text: `Use my code ${myCode} to get ₹50 off your first ride!`,
                  url: window.location.origin
                });
              } else {
                handleCopy();
              }
            }}
            className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Share2 className="w-5 h-5" /> Share Code
          </button>
        </div>

        {/* Apply Code Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Have a referral code?</h3>
          <div className="flex gap-3">
            <input
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="ENTER CODE"
              className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl font-mono uppercase focus:border-green-500 outline-none"
            />
            <button
              onClick={handleApplyCode}
              disabled={loading || !referralCode}
              className="bg-black text-white px-6 rounded-xl font-bold disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Referral;
