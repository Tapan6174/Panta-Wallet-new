import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Settings, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Copy, 
  Check, 
  RefreshCw, 
  Plus,
  X,
  ChevronDown,
  ArrowUp,
  Loader2,
  Server,
  User,
  ExternalLink,
  History,
  Sun,
  Moon,
  Filter,
  Layers,
  Zap,
  Info,
  Wallet,
  ArrowRight,
  ArrowLeftRight,
  Globe,
  ChevronRight,
  Key, 
  ShieldAlert,
  PlusCircle,
  Users,
  LogOut,
  AlertTriangle,
  Trash2,
  ChevronLeft
} from 'lucide-react';
import { WalletState, NETWORKS, Network, Account, Transaction } from '../types';
import { WalletService } from '../services/walletService';

const LOGO_URL = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHBhdGggZD0iTTQwIDcwQzQwIDY0LjQ3NzIgNDQuNDc3MiA2MCA1MCA2MEgxNTBDMTU1LjUyMyA2MCAxNjAgNjQuNDc3MiAxNjAgNzBWMTQwQzE2MCAxNDUuNTIzIDE1NS41MjMgMTUwIDE1MCAxNTBINTBDNDQuNDc3MiAxNTAgNDAgMTQ1LjUyMyA0MCAxNDBWNzBaIiBmaWxsPSIjMTRCOEE2IiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cGF0aCBkPSJNNDAgODVDNDAgNzEuMTkyOSA1MS4xOTI5IDYwIDY1IDYwSDEzNUMxNDguODA3IDYwIDE2MCA3MS4xOTI5IDE2MCA4NVYxMTBINDBWODVaIiBmaWxsPSIjMkRENEJGIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cmVjdCB4PSIxMTAiIHk9Ijg1IiB3aWR0aD0iNjUiIGhlaWdodD0iNDUiIHJ4PSIxNSIgZmlsbD0iIzBEOTQ4OCIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI2Ii8+CiAgPGNpcmNsZSBjeD0iMTQyIiBjeT0iMTA4IiByPSIxMCIgZmlsbD0iI0ZBQ0MxNSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI2Ii8+Cjwvc3ZnPg==";

interface Props {
  state: WalletState;
  setState: React.Dispatch<React.SetStateAction<WalletState>>;
  onLock: () => void;
}

type DashboardView = 'home' | 'swap' | 'activity';
type SendStep = 'input' | 'confirm' | 'sending' | 'success';
type SettingsView = 'menu' | 'switcher' | 'reveal-warning' | 'reveal-content' | 'lock-confirm';
type RevealType = 'mnemonic' | 'pk';
type TxFilterType = 'all' | 'send' | 'receive';

const SYMBOL_TO_COINGECKO_ID: Record<string, string> = {
  "ETH": "ethereum", "POL": "matic-network", "BNB": "binancecoin", 
  "SEI": "sei-network", "CELO": "celo", "USDC": "usd-coin", 
  "USDT": "tether", "DAI": "dai"
};

const POPULAR_TOKENS = [
  { symbol: "ETH", name: "Ethereum" }, { symbol: "POL", name: "Polygon" }, 
  { symbol: "BNB", name: "BNB Chain" }, { symbol: "SEI", name: "Sei" }, 
  { symbol: "CELO", name: "Celo" }, { symbol: "USDC", name: "USD Coin" }
];

export const WalletDashboard: React.FC<Props> = ({ state, setState, onLock }) => {
  const [activeTab, setActiveTab] = useState<DashboardView>('home');
  const [prices, setPrices] = useState<Record<string, number>>({
    "ETH": 2650.42, "POL": 0.4421, "BNB": 592.15, "SEI": 0.3850, "CELO": 0.5820,
    "USDC": 1.00, "USDT": 1.00, "DAI": 1.00
  });

  const [tokenBalances, setTokenBalances] = useState<Record<string, { balance: string, chains: string[] }>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [refreshingTxs, setRefreshingTxs] = useState(false);
  
  const [modalCopied, setModalCopied] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState<string | null>(null);
  
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsView, setSettingsView] = useState<SettingsView>('menu');
  const [revealType, setRevealType] = useState<RevealType>('mnemonic');
  
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendStep, setSendStep] = useState<SendStep>('input');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [sendError, setSendError] = useState('');

  const [filterType, setFilterType] = useState<TxFilterType>('all');
  
  const dashboardRef = useRef<HTMLDivElement>(null);
  const fetchSessionRef = useRef<number>(0);
  
  const activeAccount = state.accounts[state.activeAccountIndex] || state.accounts[0];
  const isDark = state.theme === 'dark';
  const isAllNetworks = state.network.isAll;

  const fetchPrices = async () => {
    try {
      const ids = Object.values(SYMBOL_TO_COINGECKO_ID).join(',');
      const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
      if (!response.ok) throw new Error('Price fetch failed');
      const data = await response.json();
      const newPrices: Record<string, number> = {};
      Object.entries(SYMBOL_TO_COINGECKO_ID).forEach(([symbol, id]) => {
        if (data[id]) newPrices[symbol] = data[id].usd;
      });
      setPrices(prev => ({ ...prev, ...newPrices }));
    } catch (err) {
      console.warn("Could not fetch real-time prices.");
    }
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const triggerComingSoon = (feature: string) => {
    setShowComingSoon(feature);
    setTimeout(() => setShowComingSoon(null), 2500);
  };

  const handleCopy = (text: string, isModal: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isModal) {
      setModalCopied(true);
      setTimeout(() => setModalCopied(false), 2000);
    }
  };

  const getFiatValue = (val: string, symbol: string) => {
    const price = prices[symbol] || 0;
    const balanceNum = parseFloat(val) || 0;
    return (balanceNum * price).toLocaleString(undefined, { 
      style: 'currency', currency: 'USD' 
    });
  };

  const refreshBalances = async () => {
    if (!state.mnemonic || !activeAccount) return;
    const session = ++fetchSessionRef.current;
    setRefreshing(true);
    setRefreshingTxs(true);
    
    const networksToFetch = isAllNetworks ? NETWORKS.filter(n => !n.isAll) : [state.network];
    let allTxs: Transaction[] = [];

    const newResults: Record<string, { balance: string, chains: string[] }> = {};

    const fetchPromises = networksToFetch.map(async (net) => {
      try {
        const [acc] = await WalletService.getAccountsFromMnemonic(state.mnemonic!, state.accounts.length, net, state.activeAccountIndex, true);
        if (session !== fetchSessionRef.current) return;

        const sym = net.symbol;
        if (!newResults[sym]) {
          newResults[sym] = { balance: "0", chains: [] };
        }
        
        const currentBal = parseFloat(newResults[sym].balance);
        const addedBal = parseFloat(acc.balance);
        newResults[sym].balance = (currentBal + addedBal).toString();
        newResults[sym].chains.push(net.name);

        if (!isAllNetworks && net.chainId === state.network.chainId) {
          const updatedAccounts = [...state.accounts];
          if (updatedAccounts[state.activeAccountIndex]) {
            updatedAccounts[state.activeAccountIndex].balance = acc.balance;
            setState(p => ({ ...p, accounts: updatedAccounts }));
          }
        }

        const txs = await WalletService.getTransactions(activeAccount.address, net);
        if (session === fetchSessionRef.current) {
          allTxs = [...allTxs, ...txs].sort((a, b) => b.timestamp - a.timestamp);
        }
      } catch (e) {
        console.warn(`Failed fetch for ${net.name}`);
      }
    });

    await Promise.all(fetchPromises);

    if (session === fetchSessionRef.current) {
      setTokenBalances(newResults);
      setState(p => ({ ...p, transactions: allTxs }));
      setRefreshing(false);
      setRefreshingTxs(false);
    }
  };

  useEffect(() => { refreshBalances(); }, [state.network.name, state.activeAccountIndex]);

  const changeNetwork = (net: Network) => {
    setState(prev => ({ ...prev, network: net }));
    setShowNetworkModal(false);
  };

  const addAccount = async () => {
    if (!state.mnemonic) return;
    setRefreshing(true);
    try {
      const nextIndex = state.accounts.length;
      const firstRealNet = NETWORKS.find(n => !n.isAll) || NETWORKS[1];
      const newAccounts = await WalletService.getAccountsFromMnemonic(state.mnemonic, nextIndex + 1, firstRealNet, undefined, false);
      setState(prev => ({ 
        ...prev, 
        accounts: newAccounts,
        activeAccountIndex: nextIndex 
      }));
      setSettingsView('menu');
    } catch (e) {
      console.error("Failed to add account", e);
    } finally {
      setRefreshing(false);
    }
  };

  const removeAccount = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (state.accounts.length <= 1) return;
    const newAccounts = state.accounts.filter((_, idx) => idx !== index);
    let newActiveIndex = state.activeAccountIndex;
    if (newActiveIndex === index) {
      newActiveIndex = 0;
    } else if (newActiveIndex > index) {
      newActiveIndex -= 1;
    }
    setState(prev => ({ ...prev, accounts: newAccounts, activeAccountIndex: newActiveIndex }));
  };

  const switchAccount = (index: number) => {
    setState(prev => ({ ...prev, activeAccountIndex: index }));
    setSettingsView('menu');
  };

  const handleSend = async () => {
    if (isAllNetworks) {
      setSendError("Please select a specific network to send funds.");
      return;
    }
    setSendStep('sending');
    try {
      const hash = await WalletService.sendTransaction(activeAccount.privateKey, recipient, amount, state.network);
      const newTx: Transaction = {
        hash, from: activeAccount.address, to: recipient, value: amount,
        symbol: state.network.symbol, timestamp: Date.now(), type: 'send', status: 'confirmed'
      };
      setState(prev => ({ ...prev, transactions: [newTx, ...prev.transactions] }));
      setSendStep('success');
      refreshBalances();
    } catch (e: any) {
      setSendError(e.message || 'Transaction failed');
      setSendStep('input');
    }
  };

  const handleCloseSendModal = () => {
    setShowSendModal(false);
    setSendStep('input');
    setRecipient('');
    setAmount('');
    setSendError('');
  };

  const displayedAssets = useMemo(() => {
    const assets = POPULAR_TOKENS.map(token => {
      const data = tokenBalances[token.symbol];
      const balance = data?.balance || "0";
      const price = prices[token.symbol] || 0;
      const usdValue = (parseFloat(balance) || 0) * price;
      
      return {
        ...token,
        balance,
        chains: data?.chains || [],
        usdValue
      };
    }).filter(a => isAllNetworks ? true : (state.network.symbol === a.symbol));

    // Sort by USD balance descending
    return assets.sort((a, b) => b.usdValue - a.usdValue);
  }, [tokenBalances, isAllNetworks, state.network.symbol, prices]);

  const aggregateBalanceFiat = useMemo(() => {
    let total = 0;
    Object.entries(tokenBalances).forEach(([symbol, data]: [string, any]) => {
      const price = prices[symbol] || 0;
      total += (parseFloat(data.balance) || 0) * price;
    });
    return total.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
  }, [tokenBalances, prices]);

  const recentTransactions = useMemo(() => state.transactions.slice(0, 5), [state.transactions]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const SettingsRow = ({ icon: Icon, label, description, onClick, destructive = false, iconBg = '' }: any) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center p-5 hover:bg-slate-500/5 transition-all group border-b ${isDark ? 'border-slate-800/50' : 'border-slate-100'}`}
    >
      <div className={`w-12 h-12 flex items-center justify-center border mr-5 shrink-0 rounded-none ${destructive ? 'bg-red-500/5 text-red-500 border-red-500/20' : isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'} ${iconBg}`}>
        <Icon className={`w-5 h-5 ${destructive ? 'text-red-500' : ''}`} />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className={`text-[12px] font-black uppercase tracking-widest ${destructive ? 'text-red-500' : isDark ? 'text-white' : 'text-slate-900'}`}>{label}</p>
        {description && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1 truncate">{description}</p>}
      </div>
      {!destructive && <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />}
    </button>
  );

  return (
    <div 
      ref={dashboardRef}
      className={`max-w-md mx-auto h-screen flex flex-col transition-colors duration-500 overflow-y-auto overflow-x-hidden no-scrollbar relative ${isDark ? 'bg-[#020617] text-white' : 'bg-[#F7F9FC] text-slate-900'}`}
    >
      <header className={`px-6 h-16 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b shrink-0 ${isDark ? 'border-slate-800/50 bg-[#020617]/90' : 'border-slate-200/50 bg-white/90'}`}>
        <div className="flex items-center space-x-2">
          <img src={LOGO_URL} alt="Logo" className="w-7 h-7" />
          <span className={`text-[11px] font-black uppercase tracking-[0.3em] ${isDark ? 'text-slate-400' : 'text-[#0f172a]'}`}>PANTA</span>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={() => setShowNetworkModal(true)} className={`flex items-center gap-1.5 text-[9px] font-black uppercase py-1.5 px-3 border transition-all rounded-none ${isDark ? 'border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/50' : 'border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-500/50 bg-white'}`}>
            {isAllNetworks ? <Globe className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-green-500" />}
            {state.network.name}
          </button>
          <div className="flex items-center space-x-1">
            <button onClick={() => setState(p => ({...p, theme: p.theme === 'dark' ? 'light' : 'dark'}))} className="p-2 transition-transform active:scale-90">
              {isDark ? <Sun className="w-4.5 h-4.5 text-slate-500" /> : <Moon className="w-4.5 h-4.5 text-slate-600" />}
            </button>
            <button onClick={() => { setSettingsView('menu'); setShowSettingsModal(true); }} className="p-2 transition-transform active:scale-90">
              <Settings className={`w-4.5 h-4.5 ${isDark ? 'text-slate-500' : 'text-slate-600'}`} />
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'home' && (
        <div className="animate-in fade-in slide-in-from-bottom-2 zoom-in-95 duration-500 px-6 pb-24">
          <section className="pt-8 pb-6">
            <div className={`p-10 border shadow-2xl relative overflow-hidden flex flex-col items-center rounded-none transition-all ${isDark ? 'bg-gradient-to-br from-[#1e293b] to-[#0f172a] border-slate-800/80' : 'bg-gradient-to-br from-[#2563EB] to-[#1d4ed8] border-blue-600 text-white shadow-blue-500/20'}`}>
              <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${isDark ? 'text-slate-400' : 'text-blue-100'}`}>
                {isAllNetworks ? 'AGGREGATE PORTFOLIO' : 'NETWORK BALANCE'}
              </p>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter flex items-baseline gap-2 mb-2">
                {isAllNetworks ? aggregateBalanceFiat : (parseFloat(tokenBalances[state.network.symbol]?.balance || '0.00').toFixed(6))} 
                {!isAllNetworks && <span className={`text-base font-bold ${isDark ? 'text-slate-500' : 'text-blue-200'}`}>{state.network.symbol}</span>}
              </h1>
              {!isAllNetworks && <p className={`text-base font-black ${isDark ? 'text-blue-500' : 'text-white'}`}>{getFiatValue(tokenBalances[state.network.symbol]?.balance || '0', state.network.symbol)}</p>}
              
              <div className="flex items-center space-x-2 mt-8 py-1.5 px-3 border border-current opacity-60 hover:opacity-100 transition-opacity cursor-pointer active:scale-95" onClick={() => handleCopy(activeAccount?.address, true)}>
                <span className="font-mono text-[9px] uppercase tracking-tighter">{activeAccount?.address.slice(0, 10)}...{activeAccount?.address.slice(-10)}</span>
                {modalCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </div>
              {refreshing && <div className="absolute top-4 right-4"><Loader2 className={`w-4 h-4 animate-spin ${isDark ? 'text-blue-500/30' : 'text-white/30'}`} /></div>}
            </div>
          </section>

          <section className="flex gap-4">
            <button onClick={() => setShowSendModal(true)} className={`flex-1 h-14 flex items-center justify-center space-x-3 rounded-none font-black uppercase text-[11px] tracking-widest transition-all active:scale-[0.98] ${isDark ? 'bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-600/20' : 'bg-[#0f172a] text-white shadow-xl shadow-slate-900/20'}`}>
              <ArrowUpRight className="w-5 h-5" /> <span>SEND</span>
            </button>
            <button onClick={() => setShowReceiveModal(true)} className={`flex-1 h-14 flex items-center justify-center space-x-3 border rounded-none font-black uppercase text-[11px] tracking-widest transition-all active:scale-[0.98] ${isDark ? 'bg-slate-900 border-slate-800 text-white shadow-lg' : 'bg-white border-slate-200 text-[#0f172a] shadow-md hover:bg-slate-50'}`}>
              <ArrowDownLeft className="w-5 h-5" /> <span>RECEIVE</span>
            </button>
            <button onClick={refreshBalances} className={`w-14 h-14 flex items-center justify-center border rounded-none transition-all active:scale-[0.98] ${isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600 shadow-md hover:bg-slate-50'}`}>
              {refreshing ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            </button>
          </section>

          <section className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">YOUR PORTFOLIO</h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{isAllNetworks ? 'MULTICHAIN' : 'MAINNET'}</p>
            </div>
            
            <div className={`border rounded-none shadow-sm transition-all overflow-hidden ${isDark ? 'bg-slate-950/20 border-slate-800 divide-y divide-slate-800/50' : 'bg-white border-slate-200 divide-y divide-slate-100'}`}>
              {displayedAssets.map((token) => (
                <div 
                  key={token.symbol} 
                  className="p-3.5 flex items-center justify-between hover:bg-blue-500/[0.02] transition-colors cursor-default group"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 flex items-center justify-center font-black text-[10px] border rounded-none shrink-0 ${isDark ? 'bg-slate-900 border-slate-800 text-slate-400 group-hover:border-blue-500/30' : 'bg-slate-50 border-slate-100 text-[#0f172a] group-hover:border-blue-200'}`}>
                      {token.symbol[0]}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[11px] font-black uppercase tracking-tighter truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{token.name}</p>
                      <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 truncate">
                        {token.chains.join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4 max-w-[50%]">
                    <p className={`text-[12px] font-black truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{parseFloat(token.balance).toFixed(6)} {token.symbol}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">{getFiatValue(token.balance, token.symbol)}</p>
                  </div>
                </div>
              ))}
              {displayedAssets.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 opacity-60">NO DETECTED BALANCES</p>
                </div>
              )}
            </div>
          </section>

          <section className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">LEDGER HISTORY</h3>
              <button onClick={() => setActiveTab('activity')} className="flex items-center space-x-2 text-[10px] font-black text-blue-500 uppercase group">
                <span>VIEW LEDGER</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
              </button>
            </div>
            {recentTransactions.length === 0 ? (
              <div className={`p-10 border border-dashed rounded-none transition-all ${isDark ? 'border-slate-800 bg-slate-900/10' : 'border-slate-300 bg-white shadow-sm'}`}>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-center opacity-60">NO RECENT ACTIVITY</p>
              </div>
            ) : (
              <div className={`border rounded-none shadow-sm transition-all overflow-hidden ${isDark ? 'bg-slate-950/20 border-slate-800 divide-y divide-slate-800/50' : 'bg-white border-slate-200 divide-y divide-slate-100'}`}>
                {recentTransactions.map((tx) => (
                  <div key={tx.hash} className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center space-x-3 overflow-hidden flex-1 min-w-0">
                      <div className={`w-8 h-8 flex items-center justify-center border rounded-none shrink-0 ${tx.type === 'send' ? 'bg-red-500/5 text-red-500 border-red-500/20' : 'bg-green-500/5 text-green-500 border-green-500/20'}`}>
                        {tx.type === 'send' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-[10px] font-black uppercase tracking-tighter truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{tx.type === 'send' ? 'WITHDRAWAL' : 'DEPOSIT'}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{formatDate(tx.timestamp)}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-4 max-w-[50%]">
                      <p className={`text-[12px] font-black truncate ${tx.type === 'send' ? (isDark ? 'text-white' : 'text-[#0f172a]') : 'text-green-500'}`}>
                        {tx.type === 'send' ? '-' : '+'}{tx.value}
                      </p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">CONFIRMED</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'swap' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-500 pb-24">
          <div className="w-20 h-20 bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-8 rotate-12">
            <ArrowLeftRight className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter italic mb-4">SWAP</h2>
          <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.3em] text-center max-w-[200px] leading-relaxed">
            DEX AGGREGATION ENGINE INTEGRATION PENDING.
          </p>
          <button 
            onClick={() => triggerComingSoon('SWAP')}
            className="mt-10 px-8 py-4 bg-blue-600 text-white font-black uppercase text-[10px] tracking-[0.3em] active:scale-95 transition-all"
          >
            NOTIFY ME
          </button>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-right-4 duration-500 pb-24">
          <section className="px-6 py-10 border-b bg-slate-500/5">
            <h2 className="text-4xl font-black tracking-tighter mb-2 uppercase italic">HISTORY</h2>
            <p className="text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">IMMUTABLE TRANSACTION LEDGER</p>
          </section>
          
          <div className="px-6 py-6 flex items-center gap-3 overflow-x-auto no-scrollbar shrink-0 border-b border-slate-200/20">
            <button onClick={() => setFilterType('all')} className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-none ${filterType === 'all' ? 'bg-blue-600 text-white shadow-lg' : 'border border-slate-300 text-slate-500 bg-white hover:border-slate-400'}`}>ALL TRANSACTIONS</button>
            {refreshingTxs && <Loader2 className="w-4.5 h-4.5 animate-spin text-blue-500" />}
          </div>

          <div className="flex-1 overflow-y-auto px-6 space-y-2.5 pt-6 pb-12">
            {state.transactions.map((tx) => (
              <div key={tx.hash} className={`p-3.5 border rounded-none transition-all shadow-sm hover:border-blue-500/40 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-center overflow-hidden gap-4">
                   <div className="flex items-center space-x-3 overflow-hidden flex-1 min-w-0">
                    <div className={`p-2 border rounded-none shrink-0 ${tx.type === 'send' ? 'text-red-500 bg-red-500/5 border-red-500/20' : 'text-green-500 bg-green-500/5 border-green-500/20'}`}>
                      {tx.type === 'send' ? <ArrowUpRight className="w-4.5 h-4.5" /> : <ArrowDownLeft className="w-4.5 h-4.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest truncate">{formatDate(tx.timestamp)}</p>
                      <h4 className="text-[11px] font-black uppercase tracking-tighter mt-0.5 truncate">{tx.type === 'send' ? 'WITHDRAWAL' : 'DEPOSIT'}</h4>
                    </div>
                   </div>
                   <div className="text-right shrink-0 min-w-0 max-w-[50%]">
                    <p className={`text-[12px] font-black truncate block ${tx.type === 'send' ? (isDark ? 'text-white' : 'text-[#0f172a]') : 'text-green-500'}`}>
                      {tx.type === 'send' ? '-' : '+'}{tx.value} <span className="text-[9px]">{tx.symbol}</span>
                    </p>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">CONFIRMED</p>
                   </div>
                </div>
              </div>
            ))}
            {state.transactions.length === 0 && (
              <div className="p-12 text-center opacity-30">
                <History className="mx-auto w-10 h-10 mb-4" />
                <p className="text-[10px] font-black tracking-widest uppercase">No Ledger History</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REDESIGNED BOTTOM NAVIGATION */}
      <nav className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md h-24 border-t flex items-stretch z-40 transition-all duration-500 ${isDark ? 'bg-[#020617] border-slate-800' : 'bg-[#F8FAFF] border-slate-200 shadow-[0_-8px_30px_-10px_rgba(0,0,0,0.08)]'}`}>
        {/* Home Tab */}
        <button 
          onClick={() => setActiveTab('home')} 
          className={`flex-1 flex flex-col items-center justify-center space-y-1.5 transition-all relative ${activeTab === 'home' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <Wallet className={`w-6 h-6 transition-all duration-300 ${activeTab === 'home' ? 'scale-110' : 'scale-100'}`} />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">PORTFOLIO</span>
          {activeTab === 'home' && <div className="absolute top-0 w-12 h-1 bg-blue-600 animate-in fade-in slide-in-from-top-1 duration-300" />}
        </button>

        {/* Swap Tab (Emphasized) */}
        <div className="flex-1 flex items-center justify-center">
          <button 
            onClick={() => setActiveTab('swap')} 
            className={`flex flex-col items-center justify-center transition-all duration-300 relative group p-3 ${activeTab === 'swap' ? 'text-blue-600' : 'text-slate-400'}`}
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500 ${activeTab === 'swap' ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30 scale-110' : 'bg-slate-200/50 group-hover:bg-slate-300/50'}`}>
              <ArrowLeftRight className={`w-7 h-7 transition-transform duration-500 ${activeTab === 'swap' ? 'rotate-180' : ''}`} />
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] mt-2 transition-all duration-300 ${activeTab === 'swap' ? 'opacity-100' : 'opacity-60'}`}>SWAP</span>
          </button>
        </div>

        {/* P2P Tab */}
        <button 
          onClick={() => window.open('https://p2p.me/en', '_blank', 'noopener,noreferrer')} 
          className={`flex-1 flex flex-col items-center justify-center space-y-1.5 transition-all relative text-slate-400 hover:text-slate-500`}
        >
          <Users className="w-6 h-6 transition-all duration-300 scale-100" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">P2P</span>
        </button>

        {/* Activity Tab */}
        <button 
          onClick={() => setActiveTab('activity')} 
          className={`flex-1 flex flex-col items-center justify-center space-y-1.5 transition-all relative ${activeTab === 'activity' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <History className={`w-6 h-6 transition-all duration-300 ${activeTab === 'activity' ? 'scale-110' : 'scale-100'}`} />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">HISTORY</span>
          {activeTab === 'activity' && <div className="absolute top-0 w-12 h-1 bg-blue-600 animate-in fade-in slide-in-from-top-1 duration-300" />}
        </button>
      </nav>

      {/* SETTINGS MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden">
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setShowSettingsModal(false)} />
          <div className={`relative w-full max-w-md h-full sm:h-auto sm:max-h-[85vh] overflow-y-auto sm:border shadow-2xl transition-all animate-in slide-in-from-bottom duration-300 flex flex-col rounded-none ${isDark ? 'bg-[#020617] border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className={`px-8 h-20 flex items-center justify-between border-b shrink-0 sticky top-0 z-20 ${isDark ? 'bg-[#020617] border-slate-800' : 'bg-white border-slate-50'}`}>
              <div className="flex items-center space-x-4">
                {settingsView !== 'menu' && (
                  <button onClick={() => setSettingsView('menu')} className="p-2 -ml-2 text-slate-500 hover:text-blue-600 transition-colors">
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                )}
                <h3 className={`font-black text-[13px] uppercase tracking-[0.3em] ${isDark ? 'text-slate-300' : 'text-[#0f172a]'}`}>
                  {settingsView === 'menu' ? 'SETTINGS' : settingsView === 'switcher' ? 'ACCOUNTS' : 'SECURITY'}
                </h3>
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="p-2 -mr-2 text-slate-400 hover:text-red-500 transition-colors"><X className="w-6 h-6" /></button>
            </div>

            <div className="flex-1 pb-12">
              {settingsView === 'menu' && (
                <div className="animate-in fade-in duration-400">
                  <div className="px-8 pt-8 pb-3"><p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">ACCOUNT MANAGEMENT</p></div>
                  <SettingsRow 
                    icon={Users} 
                    label="SWITCH ACCOUNT" 
                    description={`CURRENTLY ACTIVE: ACCOUNT ${state.activeAccountIndex + 1}`}
                    onClick={() => setSettingsView('switcher')} 
                  />
                  <SettingsRow 
                    icon={PlusCircle} 
                    label="DERIVE NEW ADDRESS" 
                    description="HD WALLET KEY DERIVATION"
                    onClick={addAccount} 
                  />
                  <div className="px-8 pt-12 pb-3"><p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">ACCESS & KEYS</p></div>
                  <SettingsRow 
                    icon={ShieldAlert} 
                    label="RECOVERY PHRASE" 
                    description="SECURE 12-WORD MNEMONIC"
                    onClick={() => { setRevealType('mnemonic'); setSettingsView('reveal-warning'); }} 
                  />
                  <SettingsRow 
                    icon={Key} 
                    label="EXPORT PRIVATE KEY" 
                    description="RAW HEXADECIMAL ACCOUNT KEY"
                    onClick={() => { setRevealType('pk'); setSettingsView('reveal-warning'); }} 
                  />
                  <div className="mt-16 border-t border-slate-200/20">
                    <SettingsRow 
                      icon={LogOut} 
                      label="SECURE LOCK" 
                      description="TERMINATE ACTIVE SESSION"
                      onClick={() => setSettingsView('lock-confirm')}
                      destructive={true}
                    />
                  </div>
                </div>
              )}
              {settingsView === 'switcher' && (
                <div className="animate-in slide-in-from-right-4 duration-400">
                  <div className="divide-y divide-slate-800/10">
                    {state.accounts.map((acc, idx) => (
                      <div key={idx} className="relative group">
                        <button 
                          onClick={() => switchAccount(idx)}
                          className={`w-full flex items-center p-6 hover:bg-slate-50 transition-all text-left ${state.activeAccountIndex === idx ? 'bg-blue-600/5' : ''}`}
                        >
                          <div className={`w-14 h-14 flex items-center justify-center border mr-6 font-black text-[12px] rounded-none transition-all ${state.activeAccountIndex === idx ? 'bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-500/20' : isDark ? 'bg-slate-950 border-slate-800 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0 pr-12">
                            <p className="text-[11px] font-black uppercase tracking-[0.1em] truncate text-blue-600 mb-1">{acc.address}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ACCOUNT {idx + 1}</p>
                          </div>
                          {state.activeAccountIndex === idx && <Check className="w-5 h-5 text-blue-500 absolute right-8" />}
                        </button>
                        {state.accounts.length > 1 && (
                          <button 
                            onClick={(e) => removeAccount(idx, e)}
                            className="absolute right-6 top-1/2 -translate-y-1/2 p-4 text-slate-400 hover:text-red-500 hover:bg-red-500/5 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {settingsView === 'reveal-warning' && (
                <div className="p-12 text-center animate-in zoom-in-95 duration-400 flex flex-col items-center justify-center min-h-[50vh]">
                  <div className="w-24 h-24 bg-orange-500/5 border border-orange-500/20 flex items-center justify-center mb-10 rounded-none">
                    <AlertTriangle className="w-14 h-14 text-orange-500" />
                  </div>
                  <h4 className="text-3xl font-black mb-4 uppercase text-orange-500 tracking-tighter italic">WARNING</h4>
                  <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.2em] mb-12 leading-relaxed">NEVER REVEAL THIS DATA TO ANYONE. UNAUTHORIZED ACCESS WILL LEAD TO TOTAL ASSET LOSS.</p>
                  <div className="w-full space-y-4">
                    <button onClick={() => setSettingsView('reveal-content')} className="w-full py-6 bg-orange-600 text-white font-black uppercase text-xs tracking-[0.3em] shadow-2xl active:scale-95 transition-all">REVEAL SECRET</button>
                    <button onClick={() => setSettingsView('menu')} className="w-full py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em]">CANCEL ACCESS</button>
                  </div>
                </div>
              )}
              {settingsView === 'reveal-content' && (
                <div className="p-10 animate-in slide-in-from-bottom-4 duration-400 flex flex-col">
                   <p className="text-[11px] font-black uppercase text-orange-500 tracking-[0.3em] mb-10 text-center italic">PLAINTEXT SENSITIVE DATA</p>
                   <div className={`p-10 border-4 border-dashed border-orange-500/20 font-mono text-[13px] break-all text-center relative select-all leading-relaxed rounded-none mb-12 ${isDark ? 'bg-slate-950 text-slate-300' : 'bg-slate-50 text-[#0f172a]'}`}>
                      {revealType === 'mnemonic' ? state.mnemonic : activeAccount?.privateKey}
                   </div>
                   <div className="space-y-4">
                      <button onClick={() => handleCopy(revealType === 'mnemonic' ? state.mnemonic! : activeAccount?.privateKey, true)} className="w-full py-6 bg-blue-600 text-white font-black uppercase text-xs tracking-[0.3em] shadow-2xl flex items-center justify-center gap-4 active:scale-95 transition-all">
                        {modalCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        {modalCopied ? 'DATA COPIED' : 'COPY TO CLIPBOARD'}
                      </button>
                      <button onClick={() => { setSettingsView('menu'); setModalCopied(false); }} className="w-full py-5 font-black uppercase text-[11px] tracking-[0.3em] text-slate-500">I HAVE BACKED IT UP</button>
                   </div>
                </div>
              )}
              {settingsView === 'lock-confirm' && (
                <div className="p-12 text-center animate-in zoom-in-95 duration-400 flex flex-col items-center justify-center min-h-[50vh]">
                   <div className="w-24 h-24 bg-red-500/5 border border-red-500/20 flex items-center justify-center mb-10 rounded-none">
                      <LogOut className="w-14 h-14 text-red-500" />
                   </div>
                   <h4 className="text-3xl font-black mb-4 uppercase tracking-tighter italic">SECURE LOCK</h4>
                   <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.2em] mb-12 leading-relaxed max-w-[260px]">DATA WILL BE PURGED FROM MEMORY. RE-ENTRY REQUIRES YOUR ENCRYPTION PASSWORD.</p>
                   <div className="w-full space-y-4">
                      <button onClick={onLock} className="w-full py-6 bg-red-600 text-white font-black uppercase text-xs tracking-[0.3em] shadow-2xl active:scale-95 transition-all">TERMINATE SESSION</button>
                      <button onClick={() => setSettingsView('menu')} className="w-full py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em] hover:text-slate-900 transition-colors">BACK TO SETTINGS</button>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADVANCED RECEIVE MODAL */}
      {showReceiveModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowReceiveModal(false)} />
          <div className={`relative w-full max-w-md shadow-2xl transition-all animate-in slide-in-from-bottom-10 duration-500 overflow-hidden rounded-none flex flex-col h-full sm:h-auto ${isDark ? 'bg-[#020617] text-white border border-slate-800' : 'bg-white text-[#0f172a] border border-slate-100'}`}>
            <div className={`px-6 h-20 flex items-center justify-between border-b shrink-0 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <button 
                onClick={() => setShowReceiveModal(false)}
                className={`flex items-center space-x-2 px-4 py-2 border transition-all active:scale-95 rounded-none font-black text-[10px] uppercase tracking-widest ${isDark ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
              >
                <ChevronLeft className="w-5 h-5" />
                <span>BACK</span>
              </button>
              <div className="flex-1 text-center">
                <h3 className="text-xl font-black tracking-tighter uppercase italic leading-none">RECEIVE</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">ACCOUNT {state.activeAccountIndex + 1}</p>
              </div>
              <button onClick={() => setShowReceiveModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-10 pt-8 pb-12 space-y-8">
              <div className={`p-8 rounded-none flex flex-col items-center justify-center relative ${isDark ? 'bg-slate-900/30 border border-slate-800' : 'bg-[#F7F9FC] border border-[#E9EFFD]'}`}>
                <div className="absolute top-4 right-6">
                  <span className={`px-3 py-1.5 rounded-none text-[9px] font-black uppercase tracking-wider ${isDark ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' : 'bg-blue-600 text-white'}`}>
                    {state.network.name.toUpperCase()}
                  </span>
                </div>
                <div className="p-6 bg-white rounded-none shadow-xl mb-6 border border-slate-100 flex items-center justify-center">
                   <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${activeAccount?.address}`} alt="QR" className="w-40 h-40" />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">SCAN TO DEPOSIT</p>
              </div>

              <div className="space-y-4">
                <div onClick={() => handleCopy(activeAccount?.address, true)} className={`p-5 flex items-center justify-between cursor-pointer border rounded-none transition-all active:bg-blue-500/5 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-[#E9EFFD]'}`}>
                  <div className="flex-1 overflow-hidden pr-4">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">PUBLIC ADDRESS</p>
                    <p className="font-mono text-[11px] font-black truncate text-blue-600">{activeAccount?.address}</p>
                  </div>
                  <div className={`p-2.5 rounded-none shrink-0 ${isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                     {modalCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </div>
                </div>
                
                <button onClick={() => handleCopy(activeAccount?.address, true)} className="w-full h-16 bg-[#1A56FF] hover:bg-blue-700 text-white font-black text-[11px] uppercase tracking-[0.3em] rounded-none shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3">
                  <Copy className="w-5 h-5" />
                  <span>{modalCopied ? 'DATA COPIED' : 'COPY ADDRESS'}</span>
                </button>
              </div>

              <div className="flex items-start space-x-3 p-5 bg-[#FFF8F4] border border-[#FFEDE2] rounded-none">
                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                <p className="text-[9px] font-black text-[#5C5C5C] leading-relaxed uppercase tracking-tight">
                  ONLY SEND ASSETS SUPPORTED ON THE <span className="text-[#FF6B00]">{state.network.name.toUpperCase()}</span>. SENDING UNSUPPORTED TOKENS MAY RESULT IN ASSET LOSS.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNetworkModal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowNetworkModal(false)} />
          <div className={`relative w-full max-w-md p-10 border-t rounded-none transition-all animate-in slide-in-from-bottom duration-400 ${isDark ? 'bg-[#020617] border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-10"><h3 className="text-2xl font-black tracking-tighter uppercase italic">SELECT NETWORK</h3><button onClick={() => setShowNetworkModal(false)}><X className="w-7 h-7 text-slate-400" /></button></div>
            <div className="space-y-3">
              {NETWORKS.map((net) => (
                <button key={net.name} onClick={() => changeNetwork(net)} className={`w-full flex items-center justify-between p-6 border rounded-none transition-all active:scale-98 ${state.network.name === net.name ? 'border-blue-600 bg-blue-500/[0.03] shadow-md' : 'border-slate-100 hover:border-slate-300 bg-white'}`}>
                  <span className="font-black text-[13px] uppercase tracking-widest">{net.name}</span>
                  {state.network.name === net.name ? <Check className="w-5 h-5 text-blue-600" /> : <ChevronRight className="w-5 h-5 text-slate-300" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showSendModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md animate-in fade-in duration-300" onClick={handleCloseSendModal} />
          <div className={`relative w-full max-w-sm p-10 border rounded-none shadow-2xl transition-all animate-in zoom-in-95 duration-400 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-10"><h3 className="text-2xl font-black uppercase italic tracking-tighter">TRANSFER</h3><button onClick={handleCloseSendModal}><X className="w-7 h-7 text-slate-400" /></button></div>
            {isAllNetworks ? (
               <div className="text-center py-10 space-y-6">
                  <Info className="mx-auto w-12 h-12 text-blue-500 opacity-50" />
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 leading-relaxed">SPECIFIC NETWORK SELECTION REQUIRED FOR TRANSACTION PROCESSING.</p>
                  <button onClick={() => { setShowSendModal(false); setShowNetworkModal(true); }} className="w-full py-5 bg-blue-600 text-white font-black text-xs uppercase tracking-[0.3em] rounded-none">OPEN SELECTOR</button>
               </div>
            ) : sendStep === 'input' ? (
              <div className="space-y-8">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">RECIPIENT ADDRESS</p>
                  <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="0x..." className={`w-full border p-5 text-xs font-mono outline-none rounded-none focus:border-blue-500 transition-colors ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-[#E9EFFD]'}`} />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">AMOUNT ({state.network.symbol})</p>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className={`w-full border p-6 text-4xl font-black outline-none rounded-none focus:border-blue-500 transition-colors ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-[#E9EFFD]'}`} />
                </div>
                {sendError && <p className="text-red-500 text-[10px] font-black uppercase text-center border-l-2 border-red-500 pl-3">{sendError}</p>}
                <button onClick={() => setSendStep('confirm')} className="w-full py-6 bg-blue-600 text-white font-black text-xs uppercase tracking-[0.3em] shadow-2xl active:scale-95 transition-all">REVIEW TRANSFER</button>
              </div>
            ) : sendStep === 'confirm' ? (
              <div className="space-y-8">
                <div className={`p-8 text-center border-4 border-dashed rounded-none ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-[#E9EFFD]'}`}>
                  <p className="text-[10px] font-black uppercase mb-3 text-slate-400 tracking-widest">SENDING {state.network.name}</p>
                  <h2 className="text-4xl font-black tracking-tighter">{amount} {state.network.symbol}</h2>
                </div>
                <button onClick={handleSend} className="w-full py-6 bg-blue-600 text-white font-black text-xs uppercase tracking-[0.3em] shadow-2xl active:scale-95 transition-all">CONFIRM & SEND</button>
              </div>
            ) : sendStep === 'sending' ? (
              <div className="py-20 flex flex-col items-center"><Loader2 className="animate-spin text-blue-500 w-14 h-14" /><p className="mt-8 text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">BROADCASTING...</p></div>
            ) : (
              <div className="py-12 text-center space-y-8 animate-in zoom-in-95"><Check className="mx-auto text-green-500 w-16 h-16 border-4 border-green-500 p-2" /><h3 className="text-3xl font-black uppercase tracking-tighter italic">SUCCESS</h3><button onClick={handleCloseSendModal} className="w-full py-6 bg-[#0f172a] text-white font-black uppercase tracking-[0.3em]">DISMISS</button></div>
            )}
          </div>
        </div>
      )}

      {showComingSoon && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[150] px-8 py-4 bg-blue-600 text-white text-[11px] font-black uppercase tracking-[0.3em] animate-in slide-in-from-bottom-5 duration-400 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)] rounded-none">
          {showComingSoon.toUpperCase()} FEATURE COMING SOON
        </div>
      )}
    </div>
  );
};