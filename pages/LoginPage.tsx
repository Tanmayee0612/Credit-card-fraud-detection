
import React, { useState } from 'react';
import { UserRole, AuthState } from '../types';

interface LoginPageProps {
  onLogin: (username: string, role: UserRole) => void;
  authState: AuthState;
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, authState, setAuthState }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authState.isLocked) return;

    if (
      (username === 'admin' && password === 'admin123') || 
      (username === 'Tanmayee Ledalla' && password === 'Tanmayee006')
    ) {
      onLogin(username === 'admin' ? 'Fortress Admin' : 'Tanmayee Ledalla', UserRole.ADMIN);
    } else if (username === 'user' && password === 'user123') {
      onLogin('John Doe', UserRole.USER);
    } else {
      const newAttempts = authState.failedAttempts + 1;
      const isLocked = newAttempts >= 3;
      setAuthState(prev => ({ ...prev, failedAttempts: newAttempts, isLocked }));
      setError(isLocked ? 'Account locked after 3 failed login attempts.' : 'Invalid credentials. Please try again.');
    }
  };

  const handleUnlock = () => {
    // Simulated unlocking via "secondary security measures"
    const confirm = window.confirm("To unlock your account, a verification code has been sent to your registered mobile. Do you wish to proceed with secondary verification?");
    if (confirm) {
       setAuthState(prev => ({ ...prev, isLocked: false, failedAttempts: 0, failedPinAttempts: 0 }));
       setError('');
       alert("Identity verified. Your account has been unlocked.");
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px] -z-10"></div>
      
      <div className="w-full max-w-md">
        {authState.isLocked ? (
          <div className="glass-panel rounded-3xl p-10 shadow-2xl border-2 border-red-500/30 text-center space-y-8 animate-bounce-short">
             <div className="w-24 h-24 bg-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-red-600/40 transform rotate-12">
               <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
             </div>
             <div>
               <h1 className="text-3xl font-black text-white mb-3">ACCESS DENIED</h1>
               <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 text-sm font-medium">
                 Your account has been temporarily blocked for security reasons after multiple failed verification attempts.
               </div>
             </div>
             <p className="text-slate-500 text-sm">Our AI system detected high-risk activity. Verification via secondary factors is required.</p>
             <button 
               onClick={handleUnlock}
               className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-lg hover:bg-slate-200 transition-all shadow-xl shadow-white/10"
             >
               Verify Identity & Unlock
             </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-[2.5rem] shadow-2xl shadow-blue-500/30 mb-6 transform hover:rotate-6 transition-transform">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              </div>
              <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Fortress AI</h1>
              <p className="text-slate-400 font-medium">Next-Gen Intelligent Fraud Prevention</p>
            </div>

            <div className="glass-panel rounded-[2rem] p-8 shadow-2xl border border-white/5">
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Internal Identifier</label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Enter ID"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Access Key</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>
                
                {error && (
                  <div className="p-4 bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-2xl font-medium animate-shake">
                    {error}
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-500 transition-all shadow-xl shadow-blue-500/20 active:scale-[0.98]"
                >
                  Authorize Access
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-slate-800/50 grid grid-cols-2 gap-4">
                <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50">
                  <span className="text-[10px] uppercase font-black text-slate-500 block mb-1">Admin Demo</span>
                  <span className="text-xs text-slate-300 block">Tanmayee Ledalla</span>
                  <span className="text-[10px] text-slate-500 block font-mono">Tanmayee006</span>
                </div>
                <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50">
                  <span className="text-[10px] uppercase font-black text-slate-500 block mb-1">Standard Demo</span>
                  <span className="text-xs text-slate-300 block">user</span>
                  <span className="text-[10px] text-slate-500 block font-mono">user123</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
