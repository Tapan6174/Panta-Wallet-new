import React, { useState } from 'react';
import { Shield, Import, PlusCircle, AlertCircle, Lock, Loader2, ChevronLeft } from 'lucide-react';
import { WalletService } from '../services/walletService';

const LOGO_URL = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHBhdGggZD0iTTQwIDcwQzQwIDY0LjQ3NzIgNDQuNDc3MiA2MCA1MCA2MEgxNTBDMTU1LjUyMyA2MCAxNjAgNjQuNDc3MiAxNjAgNzBWMTQwQzE2MCAxNDUuNTIzIDE1NS41MjMgMTUwIDE1MCAxNTBINTBDNDQuNDc3MiAxNTAgNDAgMTQ1LjUyMyA0MCAxNDBWNzBaIiBmaWxsPSIjMTRCOEE2IiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cGF0aCBkPSJNNDAgODVDNDAgNzEuMTkyOSA1MS4xOTI5IDYwIDY1IDYwSDEzNUMxNDguODA3IDYwIDE2MCA3MS4xOTI5IDE2MCA4NVYxMTBINDBWODVaIiBmaWxsPSIjMkRENEJGIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cmVjdCB4PSIxMTAiIHk9Ijg1IiB3aWR0aD0iNjUiIGhlaWdodD0iNDUiIHJ4PSIxNSIgZmlsbD0iIzBEOTQ4OCIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI2Ii8+CiAgPGNpcmNsZSBjeD0iMTQyIiBjeT0iMTA4IiByPSIxMCIgZmlsbD0iI0ZBQ0MxNSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI0Ii8+Cjwvc3ZnPg==";

interface Props {
  onComplete: (mnemonic: string, password?: string) => void;
  onBack: () => void;
}

export const WalletOnboarding: React.FC<Props> = ({ onComplete, onBack }) => {
  const [view, setView] = useState<'selection' | 'create' | 'import' | 'password'>('selection');
  const [mnemonic, setMnemonic] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isFinishing, setIsFinishing] = useState(false);

  const handleCreate = () => {
    const newMnemonic = WalletService.generateMnemonic();
    setMnemonic(newMnemonic);
    setView('create');
  };

  const handleImportProceed = () => {
    if (WalletService.validateMnemonic(mnemonic.trim())) {
      setView('password');
    } else {
      setError('Invalid mnemonic phrase.');
    }
  };

  const handleFinalize = async () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsFinishing(true);
    try {
      const encryptedVault = await WalletService.encrypt(mnemonic.trim(), password);
      localStorage.setItem('panta_vault', encryptedVault);
      onComplete(mnemonic.trim(), password);
    } catch (e) {
      setError('Failed to secure wallet. Try again.');
    } finally {
      setIsFinishing(false);
    }
  };

  const renderSelection = () => (
    <div className="flex flex-col space-y-4 max-w-md w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center mb-8">
        <div className="inline-block p-6 bg-white/5 border border-white/10 mb-6 shadow-2xl">
          <img src={LOGO_URL} alt="Logo" className="w-20 h-20" />
        </div>
        <h1 className="text-4xl font-black text-white">Panta Wallet</h1>
        <p className="mt-2 text-slate-400">Secure & Persistent Access</p>
      </div>
      <button onClick={handleCreate} className="flex items-center space-x-5 p-6 bg-white/5 border border-blue-500/20 hover:bg-white/10 active:scale-[0.98] transition-all">
        <div className="p-4 bg-blue-600 shadow-lg shadow-blue-500/20"><PlusCircle className="w-7 h-7 text-white" /></div>
        <div className="text-left"><h3 className="text-white font-black text-xl">Create New</h3><p className="text-slate-400 text-sm">Generate a 12-word seed</p></div>
      </button>
      <button onClick={() => setView('import')} className="flex items-center space-x-5 p-6 bg-white/5 border border-slate-800 hover:bg-white/10 active:scale-[0.98] transition-all">
        <div className="p-4 bg-slate-800"><Import className="w-7 h-7 text-white" /></div>
        <div className="text-left"><h3 className="text-white font-black text-xl">Import Phrase</h3><p className="text-slate-400 text-sm">Recovery from seed</p></div>
      </button>
      <button onClick={onBack} className="mt-8 text-slate-500 hover:text-white font-black uppercase text-[10px] tracking-[0.3em]">Back to Start</button>
    </div>
  );

  const renderCreate = () => (
    <div className="max-w-md w-full bg-[#0f172a] p-10 border border-slate-800 shadow-2xl animate-in zoom-in-95 duration-500">
      <h2 className="text-3xl font-black text-white mb-4">Secret Phrase</h2>
      <div className="p-8 bg-slate-950/50 border border-orange-500/20 mb-8">
        <div className="grid grid-cols-2 gap-3 mb-6">
          {mnemonic.split(' ').map((word, idx) => (
            <div key={idx} className="bg-slate-900 p-3 border border-slate-800 flex items-center space-x-3 min-w-0 overflow-hidden">
              <span className="text-slate-700 text-[10px] font-black shrink-0">{idx + 1}</span>
              <span className="text-blue-100 text-sm font-mono font-bold break-all">{word}</span>
            </div>
          ))}
        </div>
        <div className="flex items-start space-x-3 text-orange-500"><AlertCircle className="w-4 h-4 mt-0.5" /><p className="text-[10px] font-bold uppercase">Store this safely. You cannot recover it.</p></div>
      </div>
      <button onClick={() => setView('password')} className="w-full bg-white text-blue-600 font-black py-5 shadow-xl active:scale-95 text-lg">I have backed it up</button>
      <button onClick={() => setView('selection')} className="w-full mt-4 text-slate-500 uppercase text-[10px] tracking-widest font-black py-2 hover:text-slate-300 transition-colors">Back</button>
    </div>
  );

  const renderImport = () => (
    <div className="max-w-md w-full bg-[#0f172a] p-10 border border-slate-800 shadow-2xl animate-in zoom-in-95">
      <h2 className="text-3xl font-black text-white mb-8">Import</h2>
      <textarea value={mnemonic} onChange={(e) => setMnemonic(e.target.value)} placeholder="Enter mnemonic..." className="w-full h-40 bg-slate-950 border border-slate-800 p-6 text-blue-100 text-sm font-mono outline-none" />
      {error && <p className="mt-4 text-red-500 text-[10px] font-black uppercase">{error}</p>}
      <button onClick={handleImportProceed} className="w-full mt-8 bg-blue-600 text-white font-black py-5 shadow-xl active:scale-95 text-lg">Continue</button>
      <button onClick={() => setView('selection')} className="w-full mt-4 text-slate-500 uppercase text-[10px] tracking-widest font-black">Cancel</button>
    </div>
  );

  const renderPassword = () => (
    <div className="max-w-md w-full bg-[#0f172a] p-10 border border-slate-800 shadow-2xl animate-in zoom-in-95">
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-blue-600 shadow-blue-500/20 shadow-lg"><Lock className="w-6 h-6 text-white" /></div>
        <h2 className="text-3xl font-black text-white tracking-tight">Set Password</h2>
      </div>
      <p className="text-slate-400 mb-8 text-sm font-medium">This password will be required every time you unlock your wallet on this device.</p>
      <div className="space-y-4">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New Password" className="w-full bg-slate-950 border border-slate-800 p-5 text-white outline-none focus:border-blue-500/50 transition-all" />
        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm Password" className="w-full bg-slate-950 border border-slate-800 p-5 text-white outline-none focus:border-blue-500/50 transition-all" />
      </div>
      {error && <p className="mt-4 text-red-500 text-[10px] font-black uppercase">{error}</p>}
      <button disabled={isFinishing} onClick={handleFinalize} className="w-full mt-8 bg-blue-600 text-white font-black py-5 shadow-xl active:scale-95 text-lg flex items-center justify-center space-x-3">
        {isFinishing ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Secure Wallet</span>}
      </button>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#020617]">
      {view === 'selection' && renderSelection()}
      {view === 'create' && renderCreate()}
      {view === 'import' && renderImport()}
      {view === 'password' && renderPassword()}
    </div>
  );
};