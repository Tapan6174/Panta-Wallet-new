import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { WalletOnboarding } from './components/WalletOnboarding';
import { WalletDashboard } from './components/WalletDashboard';
import { WalletLogin } from './components/WalletLogin';
import { WalletState, NETWORKS } from './types';
import { WalletService } from './services/walletService';

type AppStatus = 'initial' | 'onboarding' | 'locked' | 'authenticated';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>('initial');
  const [walletState, setWalletState] = useState<WalletState>({
    mnemonic: null,
    accounts: [],
    activeAccountIndex: 0,
    network: NETWORKS[0], // Now defaults to "All Networks"
    transactions: [],
    theme: 'light'
  });

  const [isLoading, setIsLoading] = useState(true);

  // Check for vault on boot
  useEffect(() => {
    const vault = localStorage.getItem('panta_vault');
    if (vault) {
      setStatus('locked');
    } else {
      setStatus('initial');
    }
    setIsLoading(false);
  }, []);

  const handleAuthComplete = async (mnemonic: string) => {
    setIsLoading(true);
    try {
      // Optimization: Fetch account structure WITHOUT fetching balances initially.
      // This makes the transition to the dashboard near-instant.
      // The dashboard's own refresh logic will handle parallel multi-chain balance fetching.
      const firstRealNet = NETWORKS.find(n => !n.isAll) || NETWORKS[1];
      const accounts = await WalletService.getAccountsFromMnemonic(mnemonic, 3, firstRealNet, undefined, false);
      
      setWalletState(prev => ({
        ...prev,
        mnemonic,
        accounts,
        activeAccountIndex: 0
      }));
      setStatus('authenticated');
    } catch (err) {
      console.error("Auth failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLock = () => {
    setWalletState(prev => ({
      ...prev,
      mnemonic: null,
      accounts: []
    }));
    setStatus('locked');
  };

  const handleReset = () => {
    localStorage.removeItem('panta_vault');
    setWalletState({
      mnemonic: null,
      accounts: [],
      activeAccountIndex: 0,
      network: NETWORKS[0],
      transactions: [],
      theme: walletState.theme
    });
    setStatus('initial');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#020617]">
        <div className="w-16 h-16 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin mb-6" />
        <p className="text-white text-lg font-bold tracking-tight animate-pulse">Initializing Secure Context...</p>
      </div>
    );
  }

  // State Machine Routing
  if (status === 'initial') {
    return <LandingPage onExplore={() => setStatus('onboarding')} theme={walletState.theme} />;
  }

  if (status === 'onboarding') {
    return (
      <WalletOnboarding 
        onComplete={handleAuthComplete} 
        onBack={() => setStatus('initial')}
      />
    );
  }

  if (status === 'locked') {
    return <WalletLogin onUnlock={handleAuthComplete} onReset={handleReset} />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${walletState.theme === 'dark' ? 'bg-[#020617]' : 'bg-[#F8FAFC]'}`}>
      <WalletDashboard 
        state={walletState} 
        setState={setWalletState} 
        onLock={handleLock}
      />
      
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] blur-[120px] rounded-full ${walletState.theme === 'dark' ? 'bg-blue-600/10' : 'bg-blue-400/5'}`} />
      </div>
    </div>
  );
};

export default App;