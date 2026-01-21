import React, { useState } from 'react';
import { Lock, Loader2, AlertCircle, Trash2, X, AlertTriangle } from 'lucide-react';
import { WalletService } from '../services/walletService';

const LOGO_URL = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHBhdGggZD0iTTQwIDcwQzQwIDY0LjQ3NzIgNDQuNDc3MiA2MCA1MCA2MEgxNTBDMTU1LjUyMyA2MCAxNjAgNjQuNDc3MiAxNjAgNzBWMTQwQzE2MCAxNDUuNTIzIDE1NS41MjMgMTUwIDE1MCAxNTBINTBDNDQuNDc3MiAxNTAgNDAgMTQ1LjUyMyA0MCAxNDBWNzBaIiBmaWxsPSIjMTRCOEE2IiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cGF0aCBkPSJNNDAgODVDNDAgNzEuMTkyOSA1MS4xOTI5IDYwIDY1IDYwSDEzNUMxNDguODA3IDYwIDE2MCA3MS4xOTI5IDE2MCA4NVYxMTBINDBWODVaIiBmaWxsPSIjMkRENEJGIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cmVjdCB4PSIxMTAiIHk9Ijg1IiB3aWR0aD0iNjUiIGhlaWdodD0iNDUiIHJ4PSIxNSIgZmlsbD0iIzBEOTQ4OCIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI2Ii8+CiAgPGNpcmNsZSBjeD0iMTQyIiBjeT0iMTA4IiByPSIxMCIgZmlsbD0iI0ZBQ0MxNSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI0Ii8+Cjwvc3ZnPg==";

interface Props {
  onUnlock: (mnemonic: string) => void;
  onReset: () => void;
}

export const WalletLogin: React.FC<Props> = ({ onUnlock, onReset }) => {
  const [password, setPassword] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const vault = localStorage.getItem('panta_vault');
    if (!vault) return;

    setIsUnlocking(true);
    setError('');
    try {
      const mnemonic = await WalletService.decrypt(vault, password);
      onUnlock(mnemonic);
    } catch (e) {
      setError('Incorrect password. Please try again.');
    } finally {
      setIsUnlocking(false);
    }
  };

  const performReset = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onReset();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#020617] animate-in fade-in duration-1000">
      <div className="max-w-sm w-full bg-[#0f172a] p-10 border border-slate-800 shadow-2xl relative overflow-hidden">
        
        {/* Reset Confirmation Overlay */}
        {showConfirmReset && (
          <div className="absolute inset-0 z-50 bg-[#0f172a] p-10 flex flex-col items-center justify-center text-center animate-in slide-in-from-top duration-300">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-black text-white mb-4">Are you sure?</h3>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-wider mb-8 leading-relaxed">
              This will permanently delete the vault from this device. You will need your 12-word seed to recover your funds.
            </p>
            <div className="w-full space-y-3">
              <button 
                type="button"
                onClick={performReset}
                className="w-full py-4 bg-red-600 text-white font-black uppercase text-xs tracking-[0.2em] shadow-lg shadow-red-900/20 active:scale-95 transition-all"
              >
                Delete Persistent Vault
              </button>
              <button 
                type="button"
                onClick={() => setShowConfirmReset(false)}
                className="w-full py-4 bg-slate-800 text-slate-400 font-black uppercase text-xs tracking-[0.2em] active:scale-95 transition-all"
              >
                Go Back
              </button>
            </div>
          </div>
        )}

        <div className="text-center mb-10">
          <img src={LOGO_URL} alt="Logo" className="w-16 h-16 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white tracking-tight">Welcome Back</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-2">Enter password to unlock</p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-slate-950 border border-slate-800 p-5 text-white outline-none focus:border-blue-500/50 transition-all text-center"
            />
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-red-500 justify-center">
              <AlertCircle className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wide">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isUnlocking}
            className="w-full bg-blue-600 text-white font-black py-5 shadow-xl active:scale-95 text-lg flex items-center justify-center space-x-3 transition-all"
          >
            {isUnlocking ? <Loader2 className="w-6 h-6 animate-spin" /> : <span>Unlock Wallet</span>}
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-slate-800/50 text-center">
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowConfirmReset(true);
            }}
            className="flex items-center space-x-2 mx-auto text-slate-600 hover:text-red-500 transition-colors uppercase text-[9px] font-black tracking-widest"
          >
            <Trash2 className="w-3 h-3" />
            <span>Reset Wallet</span>
          </button>
          <p className="mt-2 text-slate-700 text-[8px] font-medium leading-relaxed">Deletes the local vault. Requires seed for re-import.</p>
        </div>
      </div>
    </div>
  );
};