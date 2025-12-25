import React from 'react';
import { LayoutGrid, Sparkles, Check, Circle, Archive, RotateCcw, Zap, Terminal } from 'lucide-react';
import { AnalysisPart, PART_LABELS, ViewMode } from '../types';

interface SidebarProps {
  selectedParts: AnalysisPart[];
  reinforcedParts: AnalysisPart[];
  togglePart: (part: AnalysisPart) => void;
  toggleReinforce: (part: AnalysisPart) => void;
  resetParts: () => void;
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  archiveCount: number;
  onOpenGit: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  selectedParts, 
  reinforcedParts,
  togglePart, 
  toggleReinforce,
  resetParts,
  currentView, 
  setView,
  archiveCount,
  onOpenGit
}) => {
  const parts: AnalysisPart[] = ['general', 'face', 'pose', 'breasts', 'hips', 'buttocks', 'pubis', 'legs', 'age', 'ethnicity', 'custom'];

  return (
    <div className="w-64 h-full bg-[#0b1121] border-r border-slate-800 flex flex-col flex-shrink-0 z-30 shadow-[4px_0_24px_rgba(0,0,0,0.3)]">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/10">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <h1 className="font-black text-slate-100 leading-tight uppercase tracking-tighter text-sm">HFG Analyzer</h1>
      </div>

      <div className="p-4 space-y-2 border-b border-slate-800/50">
        <button 
          onClick={() => setView('chat')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            currentView === 'chat' 
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/20' 
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="font-bold text-xs uppercase tracking-widest">Analizador</span>
        </button>
        
        <button 
          onClick={() => setView('archive')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all justify-between ${
            currentView === 'archive' 
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/20' 
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <Archive className="w-5 h-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Biblioteca</span>
          </div>
          {archiveCount > 0 && (
            <span className="bg-slate-700/50 text-slate-300 text-[10px] font-black px-2 py-0.5 rounded-md border border-slate-600/30">
              {archiveCount}
            </span>
          )}
        </button>
      </div>

      {currentView === 'chat' && (
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scrollbar-none">
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-[10px] font-black text-indigo-400 tracking-[0.2em] uppercase">Zonas de Escaneo</h3>
            <button 
              onClick={resetParts}
              className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-all group"
              title="Resetear selección"
            >
              <RotateCcw className="w-3.5 h-3.5 group-active:rotate-[-180deg] transition-transform duration-300" />
            </button>
          </div>
          
          <div className="space-y-1">
            {parts.map((part) => {
              const isSelected = selectedParts.includes(part);
              const isReinforced = reinforcedParts.includes(part);
              const isSpecial = part === 'pose' || part === 'custom';
              return (
                <div key={part} className="flex gap-1 group">
                  <button 
                    onClick={() => togglePart(part)} 
                    className={`flex-1 flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold transition-all border ${
                      isSelected 
                        ? 'bg-indigo-900/30 border-indigo-500/40 text-indigo-100 shadow-md ring-1 ring-indigo-500/10' 
                        : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800/50 hover:text-slate-200'
                    } ${isSpecial ? 'border-dashed border-slate-700/50' : ''}`}
                  >
                    <span className="uppercase tracking-wider">{PART_LABELS[part]}</span>
                    {isSelected ? (
                      <div className="w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    ) : (
                      <Circle className={`w-3.5 h-3.5 ${isSpecial ? 'text-indigo-900/40' : 'text-slate-800'} group-hover:text-slate-600`} />
                    )}
                  </button>
                  <button
                    onClick={() => toggleReinforce(part)}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isReinforced 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                        : 'bg-slate-800/30 border-transparent text-slate-600 hover:text-amber-500/50'
                    }`}
                    title="Reforzar detalle en MPP 2"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      <div className="mt-auto p-4 border-t border-slate-800/50 space-y-4">
        <button 
          onClick={onOpenGit}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-slate-700/50"
        >
          <Terminal className="w-4 h-4" />
          Guía Git / Vercel
        </button>
        <p className="text-[9px] text-slate-700 font-black tracking-[0.3em] uppercase opacity-50 text-center">HFG Analyzer v11.1</p>
      </div>
    </div>
  );
};

export default Sidebar;