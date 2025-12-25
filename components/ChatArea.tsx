import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Bot, User, Send, Loader2, Paperclip, Copy, Check, FileUp, X, AlertTriangle, Activity, Palette, Camera, Sparkles, Shield, Zap, Brush, Layers, Cpu, ClipboardPaste, ChevronDown, ChevronRight, Fingerprint, Focus, Ghost } from 'lucide-react';
import { ChatMessage, Role, AnalysisMode, AnalysisPart } from '../types';

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  onImagesSelect: (e: React.ChangeEvent<HTMLInputElement> | FileList) => void;
  selectedImages: string[];
  removeImage: (index: number) => void;
  currentMode: AnalysisMode;
  setMode: (mode: AnalysisMode) => void;
  selectedParts: AnalysisPart[];
  reinforcedParts: AnalysisPart[];
  onArchiveMessage: (messageId: string) => void;
}

const MPPBlock = ({ title, content, icon: Icon, colorClass, msgId, copiedId, setCopiedId }: any) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const copyId = `${msgId}-${title}`;

  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content);
    setCopiedId(copyId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className={`rounded-[2.5rem] border transition-all overflow-hidden ${isExpanded ? 'bg-slate-900/40 border-slate-700 shadow-2xl' : 'bg-slate-900/20 border-slate-800 hover:border-slate-700'}`}>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-8 py-5 flex items-center justify-between group transition-colors hover:bg-white/5"
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${colorClass} text-white shadow-lg`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="text-xs font-black text-white uppercase tracking-widest block">{title}</span>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{isExpanded ? 'Haz clic para contraer' : 'Haz clic para expandir'}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={copy} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-[10px] font-black hover:bg-slate-700 transition-all active:scale-95">
            {copiedId === copyId ? 'COPIADO' : 'COPIAR'}
          </button>
          {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-600" /> : <ChevronRight className="w-5 h-5 text-slate-600" />}
        </div>
      </button>
      
      {isExpanded && (
        <div 
          onClick={copy}
          className="px-8 pb-8 animate-in slide-in-from-top-2 duration-300 cursor-copy"
        >
          <div className="bg-black/40 p-8 rounded-[2rem] border border-slate-800 relative group/inner">
            <pre className="text-slate-300 text-sm font-mono whitespace-pre-wrap leading-relaxed opacity-90">{content}</pre>
            <div className="absolute inset-0 flex items-center justify-center bg-indigo-600/10 opacity-0 group-hover/inner:opacity-100 transition-opacity pointer-events-none rounded-[2rem]">
               <span className="text-[10px] font-black text-white uppercase tracking-widest bg-indigo-600 px-4 py-2 rounded-full">Copiar Contenido</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ChatArea: React.FC<ChatAreaProps> = ({
  messages, isLoading, input, setInput, onSend, onStop, onImagesSelect, selectedImages, removeImage, currentMode, setMode, onArchiveMessage
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      const dataTransfer = new DataTransfer();
      files.forEach(file => dataTransfer.items.add(file));
      onImagesSelect(dataTransfer.files);
    }
  }, [onImagesSelect]);

  useEffect(() => {
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderContent = (msg: ChatMessage) => {
    if (msg.role === Role.USER) return <div className="whitespace-pre-wrap">{msg.text}</div>;

    try {
      const data = JSON.parse(msg.text);
      if (data.error) throw new Error(data.error);

      return (
        <div className="space-y-12 w-full animate-in fade-in zoom-in-95 duration-500">
          <div className="grid grid-cols-1 gap-10">
            {data.analyses?.map((item: any, idx: number) => (
              <div key={idx} className="bg-[#1e293b]/30 border border-slate-700/50 rounded-[2.5rem] overflow-hidden shadow-2xl group hover:border-violet-500/40 transition-all">
                <div className="bg-[#0f172a]/60 px-8 py-4 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Zap className="w-4 h-4" /> {item.partName}
                  </span>
                  <span className="text-[9px] font-black bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20 uppercase tracking-tighter">Scan Result</span>
                </div>
                <div className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest"><Palette className="w-3.5 h-3.5" /> Visión General</div>
                      <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800 shadow-inner min-h-[100px] text-slate-300 text-sm italic leading-relaxed">{item.visualDescription}</div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase tracking-widest"><Brush className="w-3.5 h-3.5" /> Estudio Morfológico</div>
                      <div className="bg-amber-500/5 p-5 rounded-2xl border border-amber-500/10 shadow-inner min-h-[100px] text-amber-100/90 text-sm leading-relaxed font-medium">{item.deepStudy}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] px-10 flex items-center gap-4">
              <Layers className="w-4 h-4" /> Production Engineering Protocols
            </h3>
            
            <div className="grid grid-cols-1 gap-4 px-2">
              <MPPBlock 
                title="MPP 1: Likeness Master" 
                content={data.mpp1} 
                icon={Shield} 
                colorClass="bg-indigo-600" 
                msgId={msg.id} 
                copiedId={copiedId} 
                setCopiedId={setCopiedId} 
              />
              <MPPBlock 
                title="MPP 2: Reinforced Directive" 
                content={data.mpp2} 
                icon={Cpu} 
                colorClass="bg-amber-600" 
                msgId={msg.id} 
                copiedId={copiedId} 
                setCopiedId={setCopiedId} 
              />
              <MPPBlock 
                title="MPP 3: Posture Only" 
                content={data.mpp3} 
                icon={Activity} 
                colorClass="bg-emerald-600" 
                msgId={msg.id} 
                copiedId={copiedId} 
                setCopiedId={setCopiedId} 
              />
              <MPPBlock 
                title="MPP 4: Posture & Quality" 
                content={data.mpp4} 
                icon={Focus} 
                colorClass="bg-violet-600" 
                msgId={msg.id} 
                copiedId={copiedId} 
                setCopiedId={setCopiedId} 
              />
              <MPPBlock 
                title="MPP 5: Full Master (Env)" 
                content={data.mpp5} 
                icon={Ghost} 
                colorClass="bg-rose-600" 
                msgId={msg.id} 
                copiedId={copiedId} 
                setCopiedId={setCopiedId} 
              />
            </div>
          </div>
          
          <div className="flex justify-end pt-4 px-10">
             <button onClick={() => onArchiveMessage(msg.id)} disabled={msg.isArchived} className={`px-10 py-4 rounded-2xl text-xs font-black transition-all shadow-2xl ${msg.isArchived ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
               {msg.isArchived ? 'ARCHIVADO EN BIBLIOTECA' : 'GUARDAR ESTUDIO COMPLETO'}
             </button>
          </div>
        </div>
      );
    } catch (e) {
      return (
        <div className="text-red-400 p-8 bg-red-950/20 border border-red-500/30 rounded-3xl space-y-4 shadow-2xl">
          <div className="flex items-center gap-3 font-black uppercase text-xs"><AlertTriangle className="w-5 h-5" /> Error en Análisis</div>
          <div className="bg-black/30 p-5 rounded-xl font-mono text-xs text-red-300/90 whitespace-pre-wrap border border-red-500/20">{msg.text}</div>
        </div>
      );
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0f172a] relative overflow-hidden" 
         onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
         onDragLeave={() => setIsDragging(false)}
         onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files) onImagesSelect(e.dataTransfer.files); }}>
      {isDragging && <div className="absolute inset-0 z-50 bg-indigo-600/10 backdrop-blur-md flex flex-col items-center justify-center border-4 border-dashed border-indigo-500 m-8 rounded-[3rem] pointer-events-none"><FileUp className="w-24 h-24 text-white animate-bounce mb-6" /><p className="text-white text-3xl font-black uppercase tracking-tighter">Soltar Imágenes</p></div>}
      
      <div className="h-24 border-b border-slate-800/50 flex items-center px-10 justify-between bg-[#0b1121]/90 backdrop-blur-3xl z-20 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/20"><Zap className="w-7 h-7 text-white" /></div>
          <div>
            <h2 className="font-black text-slate-100 tracking-tight uppercase text-lg">HFG Analyzer</h2>
            <div className="flex items-center gap-2"><span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span><span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Core: Gemini 3 Pro</span></div>
          </div>
        </div>
        <div className="bg-black/30 p-1.5 rounded-2xl border border-slate-800 flex items-center shadow-inner">
          <button onClick={() => setMode('biological')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${currentMode === 'biological' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}><Activity className="w-3.5 h-3.5 mr-2 inline" />Biológico</button>
          <button onClick={() => setMode('artistic')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${currentMode === 'artistic' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}><Palette className="w-3.5 h-3.5 mr-2 inline" />Artístico</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 space-y-12 pb-44 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.length === 0 && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-6">
            <div className="w-32 h-32 bg-slate-800/20 rounded-full flex items-center justify-center border border-slate-800 shadow-inner"><Camera className="w-12 h-12 opacity-10" /></div>
            <div className="text-center space-y-2">
               <p className="font-black text-slate-500 uppercase tracking-widest">Terminal de Ingeniería Lista</p>
               <p className="text-slate-600 text-sm italic">Sube o pega imágenes para iniciar el escaneo profundo</p>
               <div className="flex items-center gap-2 text-[9px] text-indigo-400 font-bold bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 mt-4"><ClipboardPaste className="w-3 h-3" /> SOPORTA CTRL+V PARA PEGAR IMÁGENES</div>
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-8 ${msg.role === Role.USER ? 'flex-row-reverse ml-auto max-w-[85%]' : 'flex-row w-full'}`}>
            <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center mt-1 shadow-2xl ${msg.role === Role.USER ? 'bg-slate-800' : 'bg-indigo-600'}`}>
              {msg.role === Role.USER ? <User className="w-7 h-7 text-slate-400" /> : <Bot className="w-7 h-7 text-white" />}
            </div>
            <div className={`space-y-4 ${msg.role === Role.MODEL ? 'flex-1' : ''}`}>
              {msg.images && <div className="flex gap-4 mb-2 overflow-x-auto pb-4 scrollbar-none">{msg.images.map((img, i) => <img key={i} src={img} className="h-48 w-48 rounded-[2rem] object-cover border-4 border-slate-800 shadow-2xl transition-all hover:scale-105" />)}</div>}
              <div className={`text-sm ${msg.role === Role.USER ? 'bg-slate-800/80 backdrop-blur-md text-slate-200 p-6 rounded-[2rem] rounded-tr-none shadow-2xl border border-slate-700/50' : 'w-full'}`}>{renderContent(msg)}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-8 animate-in fade-in slide-in-from-left-4 duration-500">
             <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex-shrink-0 flex items-center justify-center animate-pulse"><Bot className="w-7 h-7 text-white" /></div>
             <div className="bg-[#1e293b]/60 backdrop-blur-xl border border-indigo-500/20 p-8 rounded-[2.5rem] rounded-tl-none flex flex-col gap-6 shadow-2xl min-w-[380px]">
                <div className="flex items-center gap-5">
                  <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                  <div>
                    <span className="text-sm text-white font-black uppercase tracking-widest block">Deep Thinking Scan...</span>
                    <span className="text-[10px] text-indigo-300/60 font-bold uppercase flex items-center gap-2"><Cpu className="w-3 h-3" /> Motor Gemini 3 Pro (32k Budget)</span>
                  </div>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 animate-progress-scan"></div></div>
                <button onClick={onStop} className="w-full py-2.5 bg-red-950/20 border border-red-500/30 text-red-400 rounded-xl text-[10px] font-black hover:bg-red-500 hover:text-white transition-all">DETENER ESCANEO</button>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `@keyframes progress-scan { 0% { width: 0%; } 100% { width: 100%; } } .animate-progress-scan { animation: progress-scan 45s linear infinite; }` }} />

      <div className="absolute bottom-0 left-0 right-0 p-10 bg-gradient-to-t from-[#0f172a] to-transparent z-10 pointer-events-none">
        <div className="max-w-5xl mx-auto bg-[#131b2e]/95 backdrop-blur-2xl border border-slate-800 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden pointer-events-auto">
          {selectedImages.length > 0 && <div className="p-5 flex gap-4 border-b border-slate-800/50 overflow-x-auto bg-black/20">{selectedImages.map((img, i) => <div key={i} className="relative group shrink-0"><img src={img} className="h-24 w-24 object-cover rounded-2xl border-2 border-slate-700 shadow-xl" /><button onClick={() => removeImage(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 shadow-xl hover:scale-110 transition-all"><X className="w-3 h-3" /></button></div>)}</div>}
          <div className="flex items-end p-4 gap-4">
            <button onClick={() => fileInputRef.current?.click()} className="p-5 text-slate-500 hover:text-indigo-400 hover:bg-slate-800/50 rounded-3xl transition-all"><Paperclip className="w-7 h-7" /></button>
            <input type="file" ref={fileInputRef} className="hidden" multiple onChange={(e) => onImagesSelect(e)} />
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), onSend())} placeholder="Pega imágenes (Ctrl+V) o sube referencias y escribe indicaciones..." className="flex-1 bg-transparent text-slate-200 p-5 focus:outline-none resize-none max-h-48 min-h-[64px] text-base font-medium placeholder:text-slate-700" />
            <button onClick={onSend} disabled={isLoading || (!input.trim() && selectedImages.length === 0)} className={`p-5 rounded-3xl transition-all shadow-2xl ${isLoading || (!input.trim() && selectedImages.length === 0) ? 'bg-slate-800 text-slate-600' : 'bg-white text-slate-900 hover:bg-indigo-50 hover:scale-105 active:scale-95'}`}><Send className="w-7 h-7" /></button>
          </div>
          <div className="px-10 pb-2 flex justify-end"><span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest flex items-center gap-1 opacity-50"><ClipboardPaste className="w-2.5 h-2.5" /> Ctrl + V para pegar imágenes</span></div>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;