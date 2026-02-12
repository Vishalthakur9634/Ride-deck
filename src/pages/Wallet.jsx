import React, { useState, useEffect } from 'react';
import { ArrowLeft, Wallet as WalletIcon, Plus, History, CreditCard, ArrowUpRight, ArrowDownLeft, ShieldCheck, TrendingUp, Download, PieChart, Banknote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import BottomSheet from '../components/BottomSheet';

const Wallet = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [bankDetails, setBankDetails] = useState({ upiId: '', bankName: '' });

  useEffect(() => {
    fetchWalletData();
  }, [user?.token]);

  const fetchWalletData = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/wallet/balance`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setBalance(data.balance);
        setTransactions(data.transactions);
      }
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleAction = async (type) => {
    const endpoint = type === 'add' ? 'add-money' : 'withdraw';
    if (!amount || isNaN(amount) || amount <= 0) return toast.error('Enter a valid amount');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/wallet/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ amount: parseInt(amount), bankDetails })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(type === 'add' ? 'Money added!' : 'Withdrawal successful!');
        setBalance(data.balance);
        setAmount('');
        setShowAddMoney(false);
        setShowWithdraw(false);
        fetchWalletData();
      } else toast.error(data.message || 'Operation failed');
    } catch (error) { toast.error('Server error'); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Header */}
      <div className="glass sticky top-0 z-50 px-4 py-4 flex items-center justify-between border-b border-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-100 rounded-2xl transition-all">
            <X className="w-6 h-6 text-black" />
          </button>
          <h1 className="text-xl font-black text-black">Wallet</h1>
        </div>
        <button className="p-2 bg-zinc-100 rounded-2xl">
          <PieChart className="w-5 h-5 text-zinc-600" />
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* Main Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative overflow-hidden bg-black rounded-[40px] p-8 text-white shadow-2xl shadow-black/20"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#75C058]/20 rounded-full blur-3xl -mr-20 -mt-20" />

          <div className="relative z-10 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
                <ShieldCheck className="w-4 h-4 text-[#75C058]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#75C058]">Secure Balance</span>
              </div>
              <WalletIcon className="w-6 h-6 text-white/50" />
            </div>

            <div>
              <p className="text-sm font-bold text-zinc-400 mb-1">Available Funds</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter">₹{balance.toLocaleString()}</span>
                <div className="flex items-center gap-1 text-[#75C058] text-xs font-black">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5%</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddMoney(true)}
                className="flex-1 bg-white text-black py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-white/5"
              >
                <Plus className="w-5 h-5" /> Top up
              </button>
              {user?.role === 'driver' && (
                <button
                  onClick={() => setShowWithdraw(true)}
                  className="flex-1 bg-white/10 hover:bg-white/20 backdrop-blur-md py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-sm border border-white/10 transition-all"
                >
                  <Download className="w-5 h-5" /> Withdraw
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[32px] border border-zinc-100 space-y-3">
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-black">Cards</p>
              <p className="text-xs text-zinc-400 font-bold">Manage payment methods</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-zinc-100 space-y-3">
            <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-black">Insights</p>
              <p className="text-xs text-zinc-400 font-bold">Monthly spending pattern</p>
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-black text-black tracking-tight">Activity History</h2>
            <button className="text-xs font-black text-[#75C058] uppercase tracking-widest">See all</button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[40vh] no-scrollbar">
            {loading ? (
              <div className="text-center py-20 text-zinc-400 font-bold animate-pulse">Scanning blockchain...</div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-[32px] border border-zinc-100">
                <div className="bg-zinc-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <History className="w-10 h-10 text-zinc-200" />
                </div>
                <p className="text-zinc-400 font-black text-sm">No activity recorded yet</p>
              </div>
            ) : (
              transactions.map((tx, idx) => (
                <motion.div
                  key={tx._id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white p-5 rounded-[28px] border border-zinc-100 flex items-center justify-between hover:shadow-xl hover:shadow-black/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="font-black text-black tracking-tight">{tx.description || tx.category}</p>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">{new Date(tx.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className={`text-lg font-black tracking-tighter ${tx.type === 'credit' ? 'text-emerald-500' : 'text-black'}`}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sheets */}
      <BottomSheet isOpen={showAddMoney} onClose={() => setShowAddMoney(false)} title="Top up Wallet">
        <div className="space-y-8 pb-10">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest text-center px-4">Choose suggested amount</p>
            <div className="flex gap-3">
              {[200, 500, 1000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className={`flex-1 py-4 rounded-2xl text-lg font-black transition-all border-2 ${amount === amt.toString() ? 'bg-black text-white border-black' : 'bg-zinc-50 border-zinc-100 text-zinc-400 hover:border-black hover:text-black'}`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-black text-zinc-300">₹</span>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Custom"
              className="w-full text-center text-5xl font-black py-10 bg-zinc-50 rounded-[32px] border-2 border-transparent focus:border-[#75C058] transition-all outline-none"
            />
          </div>

          <button
            onClick={() => handleAction('add')}
            className="w-full bg-[#75C058] text-white py-6 rounded-[28px] text-xl font-black shadow-2xl shadow-[#75C058]/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Confirm & Pay
          </button>
        </div>
      </BottomSheet>

      <BottomSheet isOpen={showWithdraw} onClose={() => setShowWithdraw(false)} title="Withdraw Funds">
        <div className="space-y-8 pb-10">
          <div className="bg-zinc-50 p-6 rounded-[32px] space-y-4 border border-zinc-100">
            <div>
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-2">UPI ID / Phone</label>
              <input
                placeholder="e.g. 9876543210@upi"
                value={bankDetails.upiId}
                onChange={e => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                className="w-full indrive-input mt-1"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-2">Withdrawal Amount</label>
              <div className="relative mt-1">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-zinc-400">₹</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full indrive-input pl-12"
                />
              </div>
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-[24px] border border-amber-100 flex gap-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-xs text-amber-700 font-bold leading-relaxed">Funds will be credited to your account within 30 minutes of verification.</p>
          </div>

          <button
            onClick={() => handleAction('withdraw')}
            className="w-full bg-black text-white py-6 rounded-[28px] text-xl font-black shadow-2xl shadow-black/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Request Withdrawal
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};

export default Wallet;
