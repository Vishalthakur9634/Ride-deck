import React, { useState, useEffect } from 'react';
import { X, Wallet as WalletIcon, Plus, History, CreditCard, ArrowUpRight, ArrowDownLeft, ShieldCheck, TrendingUp, Download, PieChart, Banknote } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F0E9B6] pb-24">
      {/* Header */}
      <div className="bg-[#F0E9B6]/80 backdrop-blur-md sticky top-0 z-50 px-4 py-4 flex items-center justify-between border-b border-[#1F6F5F]/10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-[#1F6F5F]/5 rounded-2xl transition-all">
            <X className="w-6 h-6 text-[#1F6F5F]" />
          </button>
          <h1 className="text-xl font-black text-[#1F6F5F] tracking-tight">My Wallet</h1>
        </div>
        <button className="p-2 bg-white/40 rounded-2xl border border-[#1F6F5F]/10 shadow-sm">
          <PieChart className="w-5 h-5 text-[#1F6F5F]" />
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* Main Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative overflow-hidden bg-[#3B3B3B] rounded-[40px] p-8 text-[#F0E9B6] shadow-2xl border border-[#F0E9B6]/10"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#1F6F5F]/40 rounded-full blur-3xl -mr-20 -mt-20" />

          <div className="relative z-10 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 bg-[#F0E9B6]/10 px-3 py-1.5 rounded-xl backdrop-blur-md border border-[#F0E9B6]/10">
                <ShieldCheck className="w-4 h-4 text-[#6FCF97]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#6FCF97]">Encrypted Vault</span>
              </div>
              <WalletIcon className="w-6 h-6 text-[#F0E9B6]/20" />
            </div>

            <div>
              <p className="text-sm font-black text-[#F0E9B6]/40 mb-1">Available Funds</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter">₹{balance.toLocaleString()}</span>
                <div className="flex items-center gap-1 text-[#6FCF97] text-xs font-black">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5%</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddMoney(true)}
                className="flex-1 bg-[#F0E9B6] text-[#1F6F5F] py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
              >
                <Plus className="w-5 h-5" /> Top up
              </button>
              {user?.role === 'driver' && (
                <button
                  onClick={() => setShowWithdraw(true)}
                  className="flex-1 bg-white/10 hover:bg-white/20 backdrop-blur-md py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-sm border border-white/10 transition-all text-white"
                >
                  <Download className="w-5 h-5" /> Withdraw
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/40 p-6 rounded-[32px] border border-[#1F6F5F]/10 space-y-3">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center border border-blue-500/20">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-[#3B3B3B]">Cards</p>
              <p className="text-[10px] text-[#3B3B3B]/40 font-bold uppercase tracking-wider">Payments</p>
            </div>
          </div>
          <div className="bg-white/40 p-6 rounded-[32px] border border-[#1F6F5F]/10 space-y-3">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-2xl flex items-center justify-center border border-purple-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-[#3B3B3B]">Insights</p>
              <p className="text-[10px] text-[#3B3B3B]/40 font-bold uppercase tracking-wider">Analytics</p>
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-black text-[#1F6F5F] tracking-tight">Recent Activity</h2>
            <button className="text-[10px] font-black text-[#1F6F5F]/40 uppercase tracking-[0.2em]">History</button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[40vh] no-scrollbar pb-10">
            {loading ? (
              <div className="text-center py-20 text-[#1F6F5F]/20 font-black animate-pulse uppercase tracking-[0.2em] text-xs">Scanning transactions...</div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-20 bg-white/40 rounded-[32px] border border-[#1F6F5F]/10">
                <div className="bg-[#1F6F5F]/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <History className="w-10 h-10 text-[#1F6F5F]/20" />
                </div>
                <p className="text-[#3B3B3B]/40 font-black text-sm uppercase tracking-wider">No activity yet</p>
              </div>
            ) : (
              transactions.map((tx, idx) => (
                <motion.div
                  key={tx._id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white/40 p-5 rounded-[28px] border border-[#1F6F5F]/5 flex items-center justify-between hover:shadow-xl hover:shadow-[#1F6F5F]/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 border ${tx.type === 'credit' ? 'bg-[#6FCF97]/10 text-[#1F6F5F] border-[#6FCF97]/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="font-black text-[#3B3B3B] tracking-tight">{tx.description || tx.category}</p>
                      <p className="text-[10px] text-[#3B3B3B]/40 font-bold uppercase tracking-widest mt-0.5">{new Date(tx.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className={`text-lg font-black tracking-tighter ${tx.type === 'credit' ? 'text-[#1F6F5F]' : 'text-[#3B3B3B]'}`}>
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
            <p className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest text-center px-4">Quick Select</p>
            <div className="flex gap-3">
              {[200, 500, 1000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className={`flex-1 py-4 rounded-2xl text-lg font-black transition-all border-2 ${amount === amt.toString() ? 'bg-[#1F6F5F] text-[#F0E9B6] border-[#1F6F5F]' : 'bg-white/40 border-[#1F6F5F]/10 text-[#1F6F5F]/40 hover:border-[#1F6F5F]/30 hover:text-[#1F6F5F]'}`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="relative text-center">
            <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest block mb-4">Enter Custom Amount</label>
            <div className="relative">
              <span className="absolute left-8 top-1/2 -translate-y-1/2 text-3xl font-black text-[#1F6F5F]/30">₹</span>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full text-center text-5xl font-black py-10 bg-white/40 rounded-[32px] border-2 border-transparent focus:border-[#1F6F5F]/30 transition-all outline-none text-[#1F6F5F]"
              />
            </div>
          </div>

          <button
            onClick={() => handleAction('add')}
            className="w-full bg-[#1F6F5F] text-[#F0E9B6] py-6 rounded-[28px] text-xl font-black shadow-2xl hover:bg-[#164f43] transition-all active:scale-95 shadow-[#1F6F5F]/10"
          >
            Confirm & Add
          </button>
        </div>
      </BottomSheet>

      <BottomSheet isOpen={showWithdraw} onClose={() => setShowWithdraw(false)} title="Withdraw Funds">
        <div className="space-y-8 pb-10">
          <div className="bg-white/40 p-6 rounded-[32px] space-y-4 border border-[#1F6F5F]/10">
            <div>
              <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest px-2">Withdrawal Destiantion (UPI/Bank)</label>
              <input
                placeholder="e.g. 9876543210@upi"
                value={bankDetails.upiId}
                onChange={e => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                className="w-full bg-[#F0E9B6]/40 p-4 rounded-xl border border-[#1F6F5F]/10 mt-2 font-black text-[#1F6F5F] outline-none focus:border-[#1F6F5F]/30"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-[#3B3B3B]/40 uppercase tracking-widest px-2">Amount to Withdraw</label>
              <div className="relative mt-2">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-[#1F6F5F]/30">₹</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-[#F0E9B6]/40 p-4 pl-12 rounded-xl border border-[#1F6F5F]/10 font-black text-[#1F6F5F] outline-none focus:border-[#1F6F5F]/30"
                />
              </div>
            </div>
          </div>

          <div className="p-5 bg-[#1F6F5F]/5 rounded-[24px] border border-[#1F6F5F]/10 flex gap-4">
            <div className="w-10 h-10 bg-[#1F6F5F]/10 rounded-xl flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5 text-[#1F6F5F]" />
            </div>
            <p className="text-xs text-[#1F6F5F]/60 font-bold leading-relaxed">Processing may take up to 30 minutes for security verification.</p>
          </div>

          <button
            onClick={() => handleAction('withdraw')}
            className="w-full bg-[#3B3B3B] text-[#F0E9B6] py-6 rounded-[28px] text-xl font-black shadow-2xl hover:bg-[#2d2d2d] transition-all active:scale-95"
          >
            Confirm Withdrawal
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};

export default Wallet;
