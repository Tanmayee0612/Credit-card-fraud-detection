
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeTransaction } from '../services/geminiService';
import { Transaction, AuthState, Merchant } from '../types';

interface TransactionPageProps {
  onTransactionSubmit: (tx: Transaction) => void;
  auth: AuthState;
  updatePinFailures: (count: number) => void;
  setLocked: (locked: boolean) => void;
}

const DEFAULT_MERCHANTS: Merchant[] = [
  { name: 'Amazon India', risk: 0.05, category: 'Electronics' },
  { name: 'Hyderabad Biryani House', risk: 0.1, category: 'Dining' },
  { name: 'Unverified Crypto Wallet', risk: 0.88, category: 'Finance' },
  { name: 'Global Software Hub', risk: 0.4, category: 'Hardware' },
];

const CATEGORIES = ['Retail', 'Dining', 'Finance', 'Hardware', 'Utility', 'Peer-to-Peer', 'Entertainment'];

const TransactionPage: React.FC<TransactionPageProps> = ({ onTransactionSubmit, auth, updatePinFailures, setLocked }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showAddMerchantModal, setShowAddMerchantModal] = useState(false);
  
  const [merchants, setMerchants] = useState<Merchant[]>(() => {
    const saved = localStorage.getItem('fortress_merchants');
    return saved ? JSON.parse(saved) : DEFAULT_MERCHANTS;
  });
  
  const [newMerchantName, setNewMerchantName] = useState('');
  const [newMerchantCategory, setNewMerchantCategory] = useState(CATEGORIES[0]);

  const [pin, setPin] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState(merchants[0]);
  const [locationState, setLocationState] = useState({
    name: 'Analyzing Network...',
    risk: 0.05
  });

  const CORRECT_PIN = "2006";

  useEffect(() => {
    localStorage.setItem('fortress_merchants', JSON.stringify(merchants));
  }, [merchants]);

  useEffect(() => {
    const fetchHumanReadableLocation = async (lat: number, lon: number) => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
        const data = await response.json();
        const city = data.address.city || data.address.town || data.address.village || data.address.state || 'Unknown Node';
        const country = data.address.country || 'India';
        setLocationState({
          name: `${city}, ${country}`,
          risk: city.toLowerCase().includes('hyderabad') ? 0.01 : 0.15
        });
      } catch (error) {
        setLocationState({ name: 'Hyderabad, India', risk: 0.01 });
      }
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchHumanReadableLocation(position.coords.latitude, position.coords.longitude);
        },
        () => {
          setLocationState({ name: 'Hyderabad, India', risk: 0.01 });
        },
        { enableHighAccuracy: true }
      );
    } else {
      setLocationState({ name: 'Hyderabad, India', risk: 0.01 });
    }
  }, []);

  const handleAddMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchantName.trim()) return;
    const newMerchant: Merchant = {
      name: newMerchantName.trim(),
      category: newMerchantCategory,
      risk: 0.35 
    };
    setMerchants([...merchants, newMerchant]);
    setSelectedMerchant(newMerchant);
    setNewMerchantName('');
    setShowAddMerchantModal(false);
  };

  const handlePinSubmit = async () => {
    if (pin.length !== 4) {
      alert("Invalid Entry: Authentication PIN must be exactly 4 digits.");
      return;
    }

    if (pin === CORRECT_PIN) {
      setLoading(true);
      setShowPinModal(false);
      
      const analysis = await analyzeTransaction(
        parseFloat(amount),
        selectedMerchant.name,
        locationState.name,
        locationState.risk,
        selectedMerchant.risk,
        auth.failedPinAttempts
      );

      const newTx: Transaction = {
        id: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: new Date().toISOString(),
        amount: parseFloat(amount),
        merchant: selectedMerchant.name,
        location: locationState.name,
        locationRisk: locationState.risk,
        merchantRisk: selectedMerchant.risk,
        pinAttempts: auth.failedPinAttempts,
        status: analysis.status!,
        riskLevel: analysis.riskLevel!,
        probability: analysis.probability!,
        explanation: analysis.explanation
      };

      updatePinFailures(0);
      onTransactionSubmit(newTx);
      setLoading(false);
      navigate('/result');
    } else {
      const newFails = auth.failedPinAttempts + 1;
      updatePinFailures(newFails);
      setPin('');
      if (newFails >= 3) {
        setLocked(true);
        setShowPinModal(false);
      } else {
        alert(`Authentication Error. Attempt ${newFails}/3. Final failure triggers node lockout.`);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 w-full flex-grow flex flex-col justify-center">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        
        <div className="md:col-span-2 space-y-6">
          <div className="bg-gradient-to-br from-blue-700 to-slate-900 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden border border-white/10">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
            </div>
            <div className="space-y-12 relative z-10">
              <div className="text-white/60 font-black tracking-[0.2em] text-[10px] uppercase">FORTRESS PREMIER</div>
              <div className="space-y-2">
                <div className="text-white font-mono text-2xl tracking-widest">**** **** **** 2006</div>
                <div className="text-white/50 text-[10px] font-black uppercase tracking-widest">USER: {auth.user?.username}</div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
             <div className="flex items-center space-x-3 text-blue-400">
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
               <span className="text-[10px] font-black uppercase tracking-widest">Verified Geolocation</span>
             </div>
             <div>
               <p className="text-sm font-black text-slate-100 uppercase tracking-tight">{locationState.name}</p>
               <p className={`text-[10px] font-bold mt-1 ${locationState.risk < 0.1 ? 'text-emerald-500' : 'text-yellow-500'}`}>
                 {locationState.risk < 0.1 ? 'PRIMARY REGION DETECTED' : 'SECONDARY ACCESS POINT'}
               </p>
             </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="glass-panel rounded-3xl p-8 border border-white/5 shadow-2xl h-full flex flex-col justify-center">
            <div className="mb-8 flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Initiate Payment</h2>
                <p className="text-slate-400 text-sm">Authorizing through SMOTE-Balanced Core</p>
              </div>
              <button onClick={() => setShowAddMerchantModal(true)} className="p-2 bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); setShowPinModal(true); }} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payee Identifier</label>
                <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {merchants.map(m => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setSelectedMerchant(m)}
                      className={`text-left px-5 py-4 rounded-xl border-2 transition-all flex justify-between items-center ${selectedMerchant.name === m.name ? 'bg-blue-600/10 border-blue-600 text-blue-400' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                    >
                      <div>
                        <span className="block font-bold text-sm">{m.name}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-600">{m.category}</span>
                      </div>
                      {selectedMerchant.name === m.name && <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Value (INR)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 font-black text-3xl">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-14 pr-6 py-6 text-4xl font-black text-white focus:outline-none focus:ring-2 focus:ring-blue-600 placeholder-slate-800"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-white text-slate-950 py-6 rounded-2xl font-black text-xl uppercase tracking-tighter hover:bg-slate-200 active:scale-[0.98] transition-all shadow-2xl">Confirm Identity & Pay</button>
            </form>
          </div>
        </div>
      </div>

      {showPinModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-sm rounded-[2.5rem] p-10 border border-white/5 animate-scale-up shadow-2xl text-center">
            <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Enter Auth Key</h3>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-8">4-Digit Security Protocol</p>
            <input
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full text-center tracking-[1.5em] text-4xl font-black bg-slate-900 border border-slate-800 rounded-2xl py-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••"
              autoFocus
            />
            <button onClick={handlePinSubmit} className="w-full mt-8 py-5 bg-blue-600 text-white rounded-2xl font-black text-lg uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-500/20">Verify PIN</button>
            <button onClick={() => setShowPinModal(false)} className="w-full mt-4 text-[10px] font-black text-slate-500 uppercase hover:text-white transition-colors">Abort Payment</button>
          </div>
        </div>
      )}

      {showAddMerchantModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-[2.5rem] p-10 border border-white/5 animate-scale-up shadow-2xl">
            <h3 className="text-2xl font-black text-white mb-8 text-center uppercase tracking-tighter">Onboard Payee</h3>
            <div className="space-y-6">
              <input type="text" value={newMerchantName} onChange={(e) => setNewMerchantName(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 text-white" placeholder="Recipient Legal Name" />
              <select value={newMerchantCategory} onChange={(e) => setNewMerchantCategory(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 text-white">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setShowAddMerchantModal(false)} className="py-4 bg-slate-800 text-slate-400 rounded-xl font-bold text-xs uppercase">Cancel</button>
                <button onClick={handleAddMerchant} className="py-4 bg-blue-600 text-white rounded-xl font-black text-xs uppercase">Register</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-slate-950/95">
          <div className="w-32 h-32 border-4 border-blue-500/20 rounded-full border-t-blue-500 animate-spin"></div>
          <p className="mt-10 text-white font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Running SMOTE-Balanced Audit...</p>
        </div>
      )}
    </div>
  );
};

export default TransactionPage;
