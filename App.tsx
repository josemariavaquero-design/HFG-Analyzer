import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar.tsx';
import ChatArea from './components/ChatArea.tsx';
import ArchiveView from './components/ArchiveView.tsx';
import GitGuideModal from './components/GitGuideModal.tsx';
import { ChatMessage, Role, AnalysisMode, AnalysisPart, ViewMode, ArchiveSession } from './types.ts';
import { sendMessageToGemini } from './services/geminiService.ts';
import { ShieldCheck, ArrowRight, Key, AlertCircle, Cpu, ExternalLink } from 'lucide-react';

const ACCESS_KEY = "HFG25";

// ESTADO_OK_V11.1 - BRANDING UPDATE
// Consolidación de nombre: HFG Analyzer.

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => sessionStorage.getItem('hfg_auth') === 'true');
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  
  const [currentMode, setCurrentMode] = useState<AnalysisMode>('artistic');
  const [selectedParts, setSelectedParts] = useState<AnalysisPart[]>([]);
  const [reinforcedParts, setReinforcedParts] = useState<AnalysisPart[]>([]);
  
  const [currentView, setCurrentView] = useState<ViewMode>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGitModalOpen, setIsGitModalOpen] = useState(false);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const [archives, setArchives] = useState<ArchiveSession[]>(() => {
    try {
      const saved = localStorage.getItem('hfg_archives_v11');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  useEffect(() => {
    localStorage.setItem('hfg_archives_v11', JSON.stringify(archives));
  }, [archives]);

  useEffect(() => {
    const checkKeyStatus = async () => {
      // @ts-ignore
      if (window.aistudio) {
        try {
          // @ts-ignore
          const hasSelected = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(hasSelected || !!process.env.API_KEY);
        } catch (e) {
          setHasApiKey(!!process.env.API_KEY);
        }
      } else {
        setHasApiKey(!!process.env.API_KEY);
      }
    };
    checkKeyStatus();
  }, []);

  const handleOpenKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio) {
      try {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      } catch (e) {
        console.error("Error opening key selector", e);
      }
    } else {
      alert("Para configurar la API_KEY en local, crea un archivo .env con: API_KEY=tu_llave");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.toUpperCase() === ACCESS_KEY.toUpperCase()) {
      setIsAuthenticated(true);
      sessionStorage.setItem('hfg_auth', 'true');
    } else {
      setAuthError(true);
      setTimeout(() => setAuthError(false), 2000);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && selectedImages.length === 0) || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      text: input || "Analizar imágenes subidas con enfoque técnico.",
      images: selectedImages.length > 0 ? [...selectedImages] : undefined,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    const imgs = [...selectedImages];
    setSelectedImages([]);
    setInput('');

    try {
      const response = await sendMessageToGemini(userMsg.text, imgs, currentMode, selectedParts, reinforcedParts);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: response,
        timestamp: Date.now(),
        isStructured: true
      }]);
    } catch (error: any) {
      if (error.message.includes("API_KEY") || error.message.includes("not found")) {
        setHasApiKey(false);
      }
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: Role.MODEL,
        text: JSON.stringify({ error: error.message }),
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchive = (messageId: string) => {
    const msg = messages.find(m => m.id === messageId);
    if (!msg) return;
    try {
      const data = JSON.parse(msg.text);
      const session: ArchiveSession = {
        id: Date.now().toString(),
        name: `SCAN-${archives.length + 1}`,
        timestamp: Date.now(),
        images: messages[messages.indexOf(msg) - 1]?.images || [],
        mode: currentMode,
        mpp1: data.mpp1,
        mpp2: data.mpp2,
        mpp3: data.mpp3,
        mpp4: data.mpp4,
        mpp5: data.mpp5,
        posePrompts: data.posePrompts,
        analyses: data.analyses
      };
      setArchives(prev => [session, ...prev]);
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isArchived: true } : m));
    } catch (e) {}
  };

  const handleImportArchives = (newArchives: ArchiveSession[]) => {
    setArchives(prev => {
      const existingIds = new Set(prev.map(a => a.id));
      const filtered = newArchives.filter(a => !existingIds.has(a.id));
      return [...filtered, ...prev];
    });
  };

  if (!hasApiKey && !process.env.API_KEY) {
    return (
      <div className="flex h-screen w-screen bg-[#0f172a] items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#131b2e] border border-amber-500/20 rounded-3xl p-10 shadow-2xl text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto border border-amber-500/30">
            <Key className="w-10 h-10 text-amber-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-white uppercase tracking-tighter">Conexión Requerida</h1>
            <p className="text-slate-400 text-sm italic">Gemini 3 Pro no detecta una llave de API activa en el navegador.</p>
          </div>
          <div className="bg-amber-950/20 p-5 rounded-2xl border border-amber-500/10 text-left space-y-3">
             <div className="flex items-center gap-2 text-amber-500 font-bold text-[10px] uppercase tracking-widest"><AlertCircle className="w-3.5 h-3.5" /> Importante</div>
             <p className="text-[10px] text-amber-100/70 leading-relaxed italic">Las variables de Vercel a veces no llegan al cliente por seguridad. Usa el botón de abajo para autorizar el motor manualmente.</p>
          </div>
          <div className="space-y-3">
            <button onClick={handleOpenKeySelector} className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl transition-all hover:bg-amber-400 hover:scale-105 active:scale-95 shadow-xl shadow-amber-900/20 flex items-center justify-center gap-2">CONFIGURAR API KEY <ExternalLink className="w-4 h-4" /></button>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="block text-[10px] text-slate-500 hover:text-indigo-400 underline uppercase font-black">Documentación de Facturación Google</a>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-screen bg-[#0f172a] items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#131b2e] border border-slate-800 rounded-3xl p-10 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/20"><ShieldCheck className="w-8 h-8 text-white" /></div>
            <h1 className="text-2xl font-black text-slate-100 text-center uppercase tracking-tighter leading-none">HFG ANALYZER</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Clave de acceso..." className={`w-full bg-[#0b1121] border py-4 px-6 rounded-2xl text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors ${authError ? 'border-red-500' : 'border-slate-700'}`} autoFocus />
            <button type="submit" className="w-full bg-white text-slate-900 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 hover:bg-indigo-50">ENTRAR <ArrowRight className="w-4 h-4" /></button>
          </form>
          <div className="mt-8 pt-6 border-t border-slate-800/50 flex flex-col items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <Cpu className="w-3 h-3 text-emerald-500" />
                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Motor: Gemini 3 Pro</span>
             </div>
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] opacity-30">Build: ESTADO_OK_V11.1</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[#0f172a] text-slate-200 overflow-hidden">
      <Sidebar selectedParts={selectedParts} reinforcedParts={reinforcedParts} togglePart={(p) => setSelectedParts(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])} toggleReinforce={(p) => { if (!selectedParts.includes(p)) setSelectedParts(prev => [...prev, p]); setReinforcedParts(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]); }} resetParts={() => { setSelectedParts([]); setReinforcedParts([]); }} currentView={currentView} setView={setCurrentView} archiveCount={archives.length} onOpenGit={() => setIsGitModalOpen(true)} />
      {currentView === 'chat' ? (
        <ChatArea messages={messages} isLoading={isLoading} input={input} setInput={setInput} onSend={handleSend} onStop={() => abortControllerRef.current?.abort()} onImagesSelect={(e) => { const files = (e as any).target?.files || (e as any); Array.from(files as FileList).forEach(f => { const r = new FileReader(); r.onload = () => setSelectedImages(prev => [...prev, r.result as string]); r.readAsDataURL(f); }); }} selectedImages={selectedImages} removeImage={(i) => setSelectedImages(prev => prev.filter((_, idx) => idx !== i))} currentMode={currentMode} setMode={setCurrentMode} selectedParts={selectedParts} reinforcedParts={reinforcedParts} onArchiveMessage={handleArchive} />
      ) : (
        <ArchiveView archives={archives} onDelete={(id) => setArchives(prev => prev.filter(a => a.id !== id))} onImport={handleImportArchives} />
      )}
      <GitGuideModal isOpen={isGitModalOpen} onClose={() => setIsGitModalOpen(false)} />
    </div>
  );
};

export default App;