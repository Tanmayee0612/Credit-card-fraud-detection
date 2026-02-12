
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Transaction, RiskLevel } from '../types';

interface ResultPageProps {
  transaction: Transaction | null;
}

const ResultPage: React.FC<ResultPageProps> = ({ transaction }) => {
  const navigate = useNavigate();
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [smsSent, setSmsSent] = useState(false);

  useEffect(() => {
    if (!transaction) {
      navigate('/transaction');
      return;
    }

    if (transaction.status === 'FRAUD' && !audioPlayed) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3);
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
      setAudioPlayed(true);
      
      // Simulate SMS alert
      setTimeout(() => setSmsSent(true), 1500);
    }
  }, [transaction, navigate, audioPlayed]);

  if (!transaction) return null;

  const isFraud = transaction.status === 'FRAUD';
  
  const riskStyles = {
    [RiskLevel.LOW]: { text: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', label: 'CLEARED' },
    [RiskLevel.MEDIUM]: { text: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', label: 'SUSPICIOUS' },
    [RiskLevel.HIGH]: { text: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', label: 'CRITICAL THREAT' },
  }[transaction.riskLevel];

  // Convert to IST
  const formattedTime = new Date(transaction.timestamp).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: true,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }) + ' (IST)';

  return (
    <div className="flex-grow flex flex-col items-center justify-center p-6 max-w-5xl mx-auto w-full py-12">
      <div className={`w-full glass-panel rounded-[3rem] overflow-hidden shadow-2xl border-2 transition-all duration-1000 ${isFraud ? 'border-red-500/30' : 'border-emerald-500/20'}`}>
        
        {/* Header Status */}
        <div className={`p-10 text-center transition-colors duration-1000 ${isFraud ? 'bg-red-500/10' : 'bg-emerald-500/5'}`}>
          <div className={`inline-flex items-center justify-center w-28 h-28 rounded-[2.5rem] mb-8 shadow-2xl transform transition-all duration-700 ${isFraud ? 'bg-red-600 scale-110 animate-pulse' : 'bg-emerald-600 rotate-12 hover:rotate-0'}`}>
            {isFraud ? (
              <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            ) : (
              <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
            )}
          </div>

          <h1 className="text-4xl font-black text-white mb-3 tracking-tight uppercase">
            {isFraud ? 'Fraud Intervention: BLOCKED' : 'Authorisation Verified'}
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">
            {isFraud 
              ? 'Our ensemble model identified high-risk variance in transaction vectors. Payment has been suspended for your protection.' 
              : 'The transaction has been successfully routed through our secure network after passing all heuristic checks.'}
          </p>

          {isFraud && smsSent && (
            <div className="mt-6 inline-flex items-center px-4 py-2 bg-slate-900/50 border border-red-500/30 rounded-xl text-red-400 text-xs font-black uppercase tracking-widest animate-bounce">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 005.456 5.456l.773-1.548a1 1 0 011.06-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
              Security alert sent to registered mobile number
            </div>
          )}
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-slate-800/50 border-t border-slate-800">
           
           {/* Transaction Features */}
           <div className="p-10 space-y-8 bg-slate-900/20">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center">
                <div className="w-1 h-4 bg-blue-500 mr-2 rounded"></div>
                Transaction Features
              </h3>
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Amount</span>
                  <span className="text-2xl text-white font-black tracking-tighter">₹{transaction.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Time of Payment</span>
                  <span className="text-xs text-slate-300 font-bold">{formattedTime}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Local Risk Node</span>
                  <div className="text-right">
                    <span className="text-xs text-white font-bold block">{transaction.location}</span>
                    <span className={`text-[10px] font-black ${transaction.locationRisk > 0.5 ? 'text-red-400' : 'text-emerald-400'}`}>
                      Anomalous Variance: {(transaction.locationRisk * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Merchant Risk</span>
                  <div className="text-right">
                    <span className="text-xs text-white font-bold block">{transaction.merchant}</span>
                    <span className={`text-[10px] font-black ${transaction.merchantRisk > 0.5 ? 'text-red-400' : 'text-emerald-400'}`}>
                      Inherent Risk Index: {transaction.merchantRisk.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Auth Verification</span>
                  <span className={`text-xs font-black ${transaction.pinAttempts > 0 ? 'text-orange-400' : 'text-slate-300'}`}>
                    {transaction.pinAttempts} FAILED PIN ATTEMPTS
                  </span>
                </div>
              </div>
           </div>

           {/* Prediction & XAI */}
           <div className="p-10 space-y-8 bg-slate-900/40">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center">
                  <div className="w-1 h-4 bg-purple-500 mr-2 rounded"></div>
                  AI Prediction Model
                </h3>
                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${riskStyles.bg} ${riskStyles.text}`}>
                  {riskStyles.label}
                </span>
              </div>
              
              <div className="space-y-6">
                 <div className="bg-slate-950/50 p-6 rounded-3xl border border-slate-800 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <p className="text-[10px] text-slate-500 font-black uppercase mb-1">Status</p>
                          <p className={`text-sm font-black ${isFraud ? 'text-red-500' : 'text-emerald-500'}`}>
                             {isFraud ? 'FRAUD DETECTED' : 'SAFE TRANSACTION'}
                          </p>
                       </div>
                       <div>
                          <p className="text-[10px] text-slate-500 font-black uppercase mb-1">Probability</p>
                          <p className="text-sm font-black text-white">{(transaction.probability * 100).toFixed(2)}% Confidence</p>
                       </div>
                    </div>

                    <div className="space-y-3">
                       <p className="text-[10px] text-slate-500 font-black uppercase">DeepSense Reasoning (Red Flags)</p>
                       {isFraud ? (
                         <div className="space-y-2">
                           {transaction.explanation?.redFlags.map((flag, i) => (
                             <div key={i} className="flex items-start bg-red-500/5 border border-red-500/10 p-3 rounded-xl">
                               <span className="text-red-500 mr-3 text-lg">⚠</span>
                               <span className="text-[11px] text-slate-300 font-medium leading-tight">{flag}</span>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="flex items-start bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl">
                            <span className="text-emerald-500 mr-3 text-lg">✓</span>
                            <span className="text-[11px] text-slate-400 leading-relaxed">
                               Ensemble trees verified zero significant distance from trusted centroid. Transaction behaviour matches Hyderabad home profile.
                            </span>
                         </div>
                       )}
                    </div>
                 </div>

                 {/* Feature Chart Simulation */}
                 <div className="space-y-2">
                   <div className="flex justify-between text-[10px] text-slate-500 font-black uppercase">
                     <span>Ensemble Health</span>
                     <span>99.2% Accuracy</span>
                   </div>
                   <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 delay-500 ${isFraud ? 'bg-red-500 w-[100%]' : 'bg-blue-500 w-[94%]'}`}></div>
                   </div>
                 </div>
              </div>
           </div>

        </div>

        {/* Action Bar */}
        <div className="p-10 bg-slate-950/40 border-t border-slate-800 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
          <button 
            onClick={() => navigate('/transaction')}
            className={`flex-grow py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all shadow-2xl ${isFraud ? 'bg-red-600 text-white hover:bg-red-500 shadow-red-600/20' : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/5'}`}
          >
            {isFraud ? 'Dismiss & Log Out' : 'Start New Transaction'}
          </button>
          <button 
            onClick={() => window.print()}
            className="px-10 py-5 bg-slate-900 text-slate-400 border border-slate-800 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:text-white transition-all"
          >
            Security Audit
          </button>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-10">
        <div className="flex items-center space-x-3 text-slate-600">
           <div className="w-8 h-8 rounded-xl bg-slate-800/50 flex items-center justify-center">
             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>
           </div>
           <span className="text-[10px] font-black uppercase tracking-widest">SMOTE-Balanced Model</span>
        </div>
        <div className="flex items-center space-x-3 text-slate-600">
           <div className="w-8 h-8 rounded-xl bg-slate-800/50 flex items-center justify-center">
             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a3 3 0 01-3-3V6zm3 1a1 1 0 00-1 1v2a1 1 0 001 1h8.14l-2.25-3 2.25-3H6z" clipRule="evenodd" /></svg>
           </div>
           <span className="text-[10px] font-black uppercase tracking-widest">Random Forest 100 Trees</span>
        </div>
        <div className="flex items-center space-x-3 text-slate-600">
           <div className="w-8 h-8 rounded-xl bg-slate-800/50 flex items-center justify-center">
             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
           </div>
           <span className="text-[10px] font-black uppercase tracking-widest">SMS Intervention Enabled</span>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
