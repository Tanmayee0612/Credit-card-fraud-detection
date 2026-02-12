
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { User, UserRole, Transaction, AuthState } from './types';
import LoginPage from './pages/LoginPage';
import TransactionPage from './pages/TransactionPage';
import ResultPage from './pages/ResultPage';
import AdminDashboard from './pages/AdminDashboard';

interface ProtectedRouteProps {
  children: React.ReactNode;
  auth: AuthState;
  role?: UserRole;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, auth, role }) => {
  if (auth.isLocked) return <Navigate to="/" />;
  if (!auth.user?.isAuthenticated) return <Navigate to="/" />;
  if (role && auth.user.role !== role) return <Navigate to="/transaction" />;
  return <>{children}</>;
};

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>(() => {
    const saved = localStorage.getItem('fortress_auth');
    return saved ? JSON.parse(saved) : {
      user: null,
      failedAttempts: 0,
      failedPinAttempts: 0,
      isLocked: false
    };
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fortress_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [lastResult, setLastResult] = useState<Transaction | null>(null);

  useEffect(() => {
    localStorage.setItem('fortress_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('fortress_auth', JSON.stringify(auth));
  }, [auth]);

  const handleLogin = (username: string, role: UserRole) => {
    setAuth(prev => ({ ...prev, user: { username, role, isAuthenticated: true }, failedAttempts: 0 }));
  };

  const handleLogout = () => {
    setAuth(prev => ({ ...prev, user: null }));
  };

  const setLocked = (locked: boolean) => {
    setAuth(prev => ({ ...prev, isLocked: locked }));
  };

  const updatePinFailures = (count: number) => {
    setAuth(prev => ({ ...prev, failedPinAttempts: count }));
  };

  const addTransaction = (tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    setLastResult(tx);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bank-gradient flex flex-col">
        {auth.user?.isAuthenticated && !auth.isLocked && (
          <nav className="glass-panel sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/5">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              </div>
              <span className="text-xl font-black tracking-tighter text-slate-100 uppercase">FORTRESS <span className="text-blue-500">AI</span></span>
            </div>
            <div className="flex items-center space-x-8">
              <Link to="/transaction" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Checkout</Link>
              {auth.user.role === UserRole.ADMIN && (
                <Link to="/admin" className="text-xs font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors">Admin Node</Link>
              )}
              <div className="flex items-center space-x-6 pl-8 border-l border-white/5">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-slate-100 uppercase tracking-widest">{auth.user.username}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{auth.user.role} Authority</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600/10 text-red-500 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all"
                >
                  <span>Logout</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                </button>
              </div>
            </div>
          </nav>
        )}

        <main className="flex-grow flex flex-col">
          <Routes>
            <Route path="/" element={
              auth.user?.isAuthenticated && !auth.isLocked ? <Navigate to="/transaction" /> : <LoginPage onLogin={handleLogin} authState={auth} setAuthState={setAuth} />
            } />
            <Route path="/transaction" element={
              <ProtectedRoute auth={auth}>
                <TransactionPage 
                  onTransactionSubmit={addTransaction} 
                  auth={auth} 
                  updatePinFailures={updatePinFailures}
                  setLocked={setLocked}
                />
              </ProtectedRoute>
            } />
            <Route path="/result" element={
              <ProtectedRoute auth={auth}>
                <ResultPage transaction={lastResult} />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute auth={auth} role={UserRole.ADMIN}>
                <AdminDashboard transactions={transactions} onLogout={handleLogout} />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        
        <footer className="py-8 text-center text-slate-600 text-xs border-t border-white/5 uppercase font-black tracking-[0.2em] bg-slate-950/20">
          <div className="flex justify-center items-center space-x-4 mb-2">
            <span className="px-3 py-1 bg-blue-900/20 text-blue-400 rounded-full border border-blue-500/20">Decision Matrix: RF-SMOTE v4.2</span>
            <span className="px-3 py-1 bg-emerald-900/20 text-emerald-400 rounded-full border border-emerald-500/20">Status: AI Secure</span>
          </div>
          &copy; 2024 Fortress AI. Secured by National Banking Core.
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
