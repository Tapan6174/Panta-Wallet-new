import React from 'react';
import { Shield, Lock, Globe, ChevronRight } from 'lucide-react';

// Custom Teal Wallet Logo (mimicking user provided image)
const LOGO_URL = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHBhdGggZD0iTTQwIDcwQzQwIDY0LjQ3NzIgNDQuNDc3MiA2MCA1MCA2MEgxNTBDMTU1LjUyMyA2MCAxNjAgNjQuNDc3MiAxNjAgNzBWMTQwQzE2MCAxNDUuNTIzIDE1NS41MjMgMTUwIDE1MCAxNTBINTBDNDQuNDc3MiAxNTAgNDAgMTQ1LjUyMyA0MCAxNDBWNzBaIiBmaWxsPSIjMTRCOEE2IiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cGF0aCBkPSJNNDAgODVDNDAgNzEuMTkyOSA1MS4xOTI5IDYwIDY1IDYwSDEzNUMxNDguODA3IDYwIDE2MCA3MS4xOTI5IDE2MCA4NVYxMTBINDBWODVaIiBmaWxsPSIjMkRENEJGIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjYiLz4KICA8cmVjdCB4PSIxMTAiIHk9Ijg1IiB3aWR0aD0iNjUiIGhlaWdodD0iNDUiIHJ4PSIxNSIgZmlsbD0iIzBEOTQ4OCIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI2Ii8+CiAgPGNpcmNsZSBjeD0iMTQyIiBjeT0iMTA4IiByPSIxMCIgZmlsbD0iI0ZBQ0MxNSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSI0Ii8+Cjwvc3ZnPg==";

interface Props {
  onExplore: () => void;
  theme?: 'light' | 'dark';
}

export const LandingPage: React.FC<Props> = ({ onExplore, theme = 'light' }) => {
  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col items-center relative overflow-hidden pt-24 pb-16 transition-colors duration-500 ${isDark ? 'bg-[#020617]' : 'bg-[#F8FAFC]'}`}>
      {/* Background Orbs */}
      <div className={`absolute top-1/4 -left-20 w-96 h-96 blur-[120px] rounded-full animate-pulse ${isDark ? 'bg-blue-600/10' : 'bg-blue-400/10'}`} />
      <div className={`absolute bottom-1/4 -right-20 w-96 h-96 blur-[120px] rounded-full animate-pulse delay-700 ${isDark ? 'bg-indigo-600/10' : 'bg-indigo-400/10'}`} />

      {/* Hero Section */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center space-y-12">
        <div className="space-y-6 animate-in fade-in slide-in-from-top-8 duration-1000">
          <div className="flex justify-center mb-6">
            <div className={`p-5 rounded-[3rem] border shadow-2xl backdrop-blur-md ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
              <img src={LOGO_URL} alt="Panta Logo" className="w-24 h-24 object-contain" />
            </div>
          </div>
          
          <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide uppercase mb-4 ${isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-100 text-blue-600'}`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDark ? 'bg-blue-400' : 'bg-blue-500'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isDark ? 'bg-blue-500' : 'bg-blue-600'}`}></span>
            </span>
            <span>Local & Secure Signing</span>
          </div>
          
          <h1 className={`text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.1] ${isDark ? 'text-white' : 'text-slate-900'}`}>
            The intelligent way to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500">
              manage your assets.
            </span>
          </h1>
          
          <p className={`max-w-2xl mx-auto text-base md:text-lg font-light leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Panta is a non-custodial gateway for the decentralized web. 
            Experience institutional-grade security with the simplicity of a modern, intuitive interface.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <button
            onClick={onExplore}
            className={`group relative px-8 py-4 font-bold rounded-2xl transition-all hover:scale-105 active:scale-95 flex items-center space-x-3 overflow-hidden shadow-xl ${isDark ? 'bg-white text-black' : 'bg-blue-600 text-white shadow-blue-500/20'}`}
          >
            <div className={`absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity`} />
            <span>Explore Panta Wallet</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 animate-in fade-in zoom-in-95 duration-1000 delay-500">
          <div className={`p-8 rounded-3xl border text-left space-y-4 transition-all group ${isDark ? 'bg-white/5 border-slate-800/50 hover:border-blue-500/30' : 'bg-white border-slate-200 hover:border-blue-300 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'}`}>
              <Shield className="w-6 h-6" />
            </div>
            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Non-Custodial</h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Your keys never leave your browser. Fully localized encryption ensures total sovereignty over your digital identity.
            </p>
          </div>

          <div className={`p-8 rounded-3xl border text-left space-y-4 transition-all group ${isDark ? 'bg-white/5 border-slate-800/50 hover:border-indigo-500/30' : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100'}`}>
              <Lock className="w-6 h-6" />
            </div>
            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>100% Secure</h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Engineered with audited cryptographic standards. Every interaction is signed locally, protecting you from malicious actors.
            </p>
          </div>

          <div className={`p-8 rounded-3xl border text-left space-y-4 transition-all group ${isDark ? 'bg-white/5 border-slate-800/50 hover:border-purple-500/30' : 'bg-white border-slate-200 hover:border-purple-300 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'bg-purple-500/10 text-purple-400 group-hover:bg-purple-500/20' : 'bg-purple-50 text-purple-600 group-hover:bg-purple-100'}`}>
              <Globe className="w-6 h-6" />
            </div>
            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Multi-Chain</h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Seamlessly switch between Ethereum, Polygon, and major testnets with standardized HD path derivation.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Decoration */}
      <div className={`mt-16 text-[10px] font-medium tracking-[0.3em] uppercase opacity-60 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
        Built for the future of finance
      </div>
    </div>
  );
};