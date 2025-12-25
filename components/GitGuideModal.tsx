
import React, { useState } from 'react';
import { X, Copy, Check, Terminal, GitBranch, Share2 } from 'lucide-react';

interface GitGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GitGuideModal: React.FC<GitGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'update'>('upload');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const CommandBlock = ({ label, cmd, id }: { label: string, cmd: string, id: string }) => (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">{label}</label>
      <div className="bg-[#0b1121] border border-slate-800 rounded-xl p-4 flex items-center justify-between group hover:border-slate-700 transition-colors">
        <div className="flex items-center gap-3 font-mono text-sm">
          <span className="text-slate-600 select-none">$_</span>
          <span className="text-emerald-400">{cmd}</span>
        </div>
        <button 
          onClick={() => copyToClipboard(cmd, id)}
          className="p-2 bg-slate-800/50 text-slate-400 hover:text-white rounded-lg transition-all opacity-0 group-hover:opacity-100"
        >
          {copiedId === id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-[#131b2e] border border-slate-800 w-full max-w-xl rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-800 bg-[#0b1121]/50">
          <div className="flex gap-8">
            <button 
              onClick={() => setActiveTab('upload')}
              className={`relative pb-4 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'upload' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Primera Subida
              {activeTab === 'upload' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-white rounded-full animate-in slide-in-from-left-2" />}
            </button>
            <button 
              onClick={() => setActiveTab('update')}
              className={`relative pb-4 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'update' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Actualización
              {activeTab === 'update' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-white rounded-full animate-in slide-in-from-left-2" />}
            </button>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-xl transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800">
          {activeTab === 'upload' ? (
            <>
              <CommandBlock id="u1" label="1. Inicializar" cmd="git init" />
              <CommandBlock id="u2" label="2. Añadir Archivos" cmd="git add ." />
              <CommandBlock id="u3" label="3. Primer Commit" cmd='git commit -m "Initial commit"' />
              <CommandBlock id="u4" label="4. Rama Principal" cmd="git branch -M main" />
              <CommandBlock id="u5" label="5. Conectar Remoto" cmd="git remote add origin <TU_URL_REPO>" />
              <CommandBlock id="u6" label="6. Subir" cmd="git push -u origin main" />
            </>
          ) : (
            <>
              <CommandBlock id="up1" label="1. Añadir Cambios" cmd="git add ." />
              <CommandBlock id="up2" label="2. Confirmar Cambios" cmd='git commit -m "Actualización"' />
              <CommandBlock id="up3" label="3. Subir Cambios" cmd="git push" />
            </>
          )}
        </div>

        <div className="bg-[#0b1121]/50 p-6 border-t border-slate-800 flex items-center justify-between">
           <div className="flex items-center gap-3 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
             <GitBranch className="w-4 h-4" />
             Workflow de Despliegue Seguro
           </div>
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] text-emerald-500/70 font-black uppercase">Ready to Sync</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default GitGuideModal;
