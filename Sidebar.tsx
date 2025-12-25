import React from 'react';
import { LayoutGrid, Sparkles, Activity, Palette, Check, Circle, Archive } from 'lucide-react';
import { AnalysisMode, AnalysisPart, PART_LABELS, ViewMode } from '../types';

interface SidebarProps {
  currentMode: AnalysisMode;
  setMode: (mode: AnalysisMode) => void;
  selectedParts: AnalysisPart[];
  togglePart: (part: AnalysisPart) => void;
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  archiveCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  setMode, 
  selectedParts, 
  togglePart, 
  currentView, 
  setView,
  archiveCount
}) => {
  const parts: AnalysisPart[] = ['general', 'face', 'breasts', 'hips', 'buttocks', 'pubis', 'legs', 'age', 'ethnicity'];

  return (
    <div className="w-64 h-full bg-[#0b1121] border-r border-slate-800 flex flex-col flex-shrink-0">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <h1 className="font-bold text-slate-100 leading-tight">Prompt Engineer</h1>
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
          <span className="font-medium text-sm">Analizador</span>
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
            <span className="font-medium text-sm">Biblioteca</span>
          </div>
          {archiveCount > 0 && (
            <span className="bg-slate-700 text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {archiveCount}
            </span>
          )}
        </button>
      </div>

      {currentView === 'chat' && (
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6">
          <div className="bg-[#131b2e] rounded-2xl p-4 border border-slate-800 mt-4">
            <h3 className="text-xs font-bold text-pink-500 mb-3 tracking-wider uppercase">MODO</h3>
            <div className="space-y-2">
              <button 
                onClick={() => setMode('biological')}
                className={`w-full p-2.5 rounded-lg border transition-all flex items-center gap-3 ${
                  currentMode === 'biological' ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-100' : 'bg-slate-800/30 border-slate-700/50 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span className="text-sm font-medium text-left">Biológico</span>
              </button>
              <button 
                onClick={() => setMode('artistic')}
                className={`w-full p-2.5 rounded-lg border transition-all flex items-center gap-3 ${
                  currentMode === 'artistic' ? 'bg-violet-900/20 border-violet-500/50 text-violet-100' : 'bg-slate-800/30 border-slate-700/50 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Palette className="w-4 h-4" />
                <span className="text-sm font-medium text-left">Artístico</span>
              </button>
            </div>
          </div>

          <div className="bg-[#131b2e] rounded-2xl p-4 border border-slate-800">
            <h3 className="text-xs font-bold text-pink-500 mb-3 tracking-wider uppercase">ZONAS DE ESCANEO</h3>
            <div className="space-y-1">
              {parts.map((part) => (
                <button key={part} onClick={() => togglePart(part)} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all border ${selectedParts.includes(part) ? 'bg-indigo-900/40 border-indigo-500/50 text-indigo-100' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                  <span className="capitalize">{PART_LABELS[part]}</span>
                  {selectedParts.includes(part) ? <Check className="w-4 h-4 text-indigo-400" /> : <Circle className="w-4 h-4 text-slate-700" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className="mt-auto p-4 border-t border-slate-800 text-center">
        <p className="text-[10px] text-slate-600 font-bold tracking-widest uppercase">HFG-ANALYZER v4.0</p>
      </div>
    </div>
  );
};

export default Sidebar;