
import React, { useState, useMemo, useRef } from 'react';
import { ArchiveSession, ANALYSIS_CATEGORIES } from '../types';
import { Layers, Search, Copy, Check, Clock, Trash2, ChevronDown, ChevronRight, ChevronLeft, FileText, X, Tag, ListFilter, RotateCcw, Download, Upload, Shield, Cpu, Activity, Fingerprint, Ghost, Focus } from 'lucide-react';

interface ArchiveViewProps {
  archives: ArchiveSession[];
  onDelete: (id: string) => void;
  onImport: (newArchives: ArchiveSession[]) => void;
}

const CollapsibleMPP = ({ title, content, icon: Icon, colorClass, id, copiedId, copyToClipboard }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="space-y-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl hover:bg-slate-800/60 transition-all"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${colorClass}`}><Icon className="w-4 h-4 text-white" /></div>
          <span className="text-[10px] font-black text-white uppercase tracking-widest">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={(e) => { e.stopPropagation(); copyToClipboard(content, `${id}-${title}`); }} className="text-[9px] font-black bg-white/5 px-2 py-1 rounded hover:bg-white/10 text-slate-400">
            {copiedId === `${id}-${title}` ? 'COPIADO' : 'COPIAR'}
          </button>
          {isOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
        </div>
      </button>
      {isOpen && (
        <div onClick={() => copyToClipboard(content, `${id}-${title}`)} className="bg-black/40 border border-slate-800 p-5 rounded-xl cursor-copy animate-in slide-in-from-top-2">
          <pre className="text-slate-300 font-mono text-xs whitespace-pre-wrap leading-relaxed">{content}</pre>
        </div>
      )}
    </div>
  );
};

const ArchiveView: React.FC<ArchiveViewProps> = ({ archives, onDelete, onImport }) => {
  const [expandedId, setExpandedId] = useState<string | null>(archives.length > 0 ? archives[0].id : null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewerImages, setViewerImages] = useState<string[] | null>(null);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdvancedSearch, setIsAdvancedSearch] = useState(false);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getPhrasesForCategory = (category: string) => {
    const phrases = new Set<string>();
    archives.forEach(session => {
      session.analyses.forEach(analysis => {
        if (analysis.category === category) {
          const parts = analysis.visualDescription.split(/[,.;]/).map(p => p.trim()).filter(p => p.length > 2);
          parts.forEach(p => phrases.add(p));
        }
      });
    });
    return Array.from(phrases).sort();
  };

  const toggleAttribute = (category: string, phrase: string) => {
    setSelectedAttributes(prev => {
      const current = prev[category] || [];
      const next = current.includes(phrase) ? current.filter(p => p !== phrase) : [...current, phrase];
      const newFilters = { ...prev, [category]: next };
      if (next.length === 0) delete newFilters[category];
      return newFilters;
    });
  };

  const filteredArchives = useMemo(() => {
    return archives.filter(session => {
      const searchTerms = searchQuery.toLowerCase().split(' ').filter(t => t.length > 0);
      const sessionContent = `${session.name} ${session.analyses.map(a => a.visualDescription).join(' ')} ${session.mpp1}`.toLowerCase();
      const matchesText = searchTerms.length === 0 || searchTerms.every(term => sessionContent.includes(term));
      if (!matchesText) return false;
      const attributeEntries = Object.entries(selectedAttributes) as [string, string[]][];
      if (attributeEntries.length === 0) return true;
      return attributeEntries.every(([category, phrases]) => {
        return session.analyses.some(analysis => 
          analysis.category === category && 
          phrases.some(phrase => analysis.visualDescription.toLowerCase().includes(phrase.toLowerCase()))
        );
      });
    });
  }, [archives, searchQuery, selectedAttributes]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openViewer = (images: string[], index: number = 0) => {
    if (!images || images.length === 0) return;
    setViewerImages(images);
    setViewerIndex(index);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(archives, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `hfg_biblioteca_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) { onImport(json); alert(`Importación exitosa.`); }
        else { alert("Formato incorrecto."); }
      } catch (err) { alert("Error al procesar JSON."); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0f172a] space-y-8 scrollbar-thin scrollbar-thumb-slate-700">
      {viewerImages && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <button onClick={() => setViewerImages(null)} className="absolute top-6 right-6 p-2 bg-slate-800 text-white rounded-full hover:scale-110"><X className="w-6 h-6" /></button>
          <img src={viewerImages[viewerIndex]} className="max-h-[85vh] max-w-full object-contain rounded-lg shadow-2xl" alt="Viewer" />
        </div>
      )}

      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3"><Layers className="w-6 h-6 text-violet-500" /> Biblioteca de Fichas</h2>
            <p className="text-slate-500 text-sm mt-1">{filteredArchives.length} resultados encontrados</p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="text" placeholder="Buscar..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-[#1e293b] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-violet-500 shadow-inner" />
            </div>
            <button onClick={() => setIsAdvancedSearch(!isAdvancedSearch)} className={`p-2.5 rounded-xl border flex items-center gap-2 text-sm font-bold transition-all ${isAdvancedSearch ? 'bg-violet-600 border-violet-500 text-white' : 'bg-[#1e293b] border-slate-700 text-slate-400'}`}><ListFilter className="w-4 h-4" />{isAdvancedSearch ? 'Ocultar Filtros' : 'Filtros'}</button>
          </div>
        </div>

        <div className="flex items-center gap-4 border-y border-slate-800/50 py-4">
           <button onClick={handleExport} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-xl text-xs font-black uppercase hover:bg-indigo-600 hover:text-white transition-all"><Download className="w-4 h-4" /> Exportar JSON</button>
           <button onClick={handleImportClick} className="flex items-center gap-2 px-6 py-2.5 bg-violet-600/10 border border-violet-500/20 text-violet-400 rounded-xl text-xs font-black uppercase hover:bg-violet-600 hover:text-white transition-all"><Upload className="w-4 h-4" /> Importar JSON</button>
           <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
        </div>

        {isAdvancedSearch && (
          <div className="bg-[#131b2e] border border-violet-500/30 rounded-2xl p-6 space-y-6 animate-in slide-in-from-top-4 duration-300">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {ANALYSIS_CATEGORIES.map(category => {
                const phrases = getPhrasesForCategory(category);
                const selected = selectedAttributes[category] || [];
                return (
                  <div key={category} className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase px-1">{category}</label>
                    <div className="relative group/select">
                      <div className="w-full bg-[#1e293b] border border-slate-700 rounded-lg p-2.5 text-[11px] text-slate-300 flex items-center justify-between cursor-pointer">
                        <span className="truncate">{selected.length > 0 ? selected.join(', ') : 'Explorar...'}</span>
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="absolute top-full left-0 right-0 mt-1 bg-[#1e293b] border border-slate-700 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto opacity-0 invisible group-hover/select:opacity-100 group-hover/select:visible transition-all p-2 space-y-1">
                        {phrases.map(phrase => (
                          <button key={phrase} onClick={() => toggleAttribute(category, phrase)} className={`w-full text-left px-3 py-2 rounded-lg text-[10px] flex items-center justify-between ${selected.includes(phrase) ? 'bg-violet-600/20 text-violet-300' : 'text-slate-400 hover:bg-slate-800'}`}>{phrase} {selected.includes(phrase) && <Check className="w-3 h-3" />}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {filteredArchives.map((session) => (
          <div key={session.id} className="bg-[#131b2e] border border-slate-800 rounded-2xl overflow-hidden shadow-md">
            <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-800/50 transition-colors" onClick={() => setExpandedId(expandedId === session.id ? null : session.id)}>
              <div className="flex items-center gap-4">
                {expandedId === session.id ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                <div className="flex -space-x-3 cursor-zoom-in" onClick={(e) => { e.stopPropagation(); openViewer(session.images); }}>
                  {session.images?.slice(0, 3).map((img, i) => <img key={i} src={img} className="w-12 h-12 rounded-lg border-2 border-[#131b2e] object-cover shadow-lg" alt="Ref" />)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200"><span className="text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded mr-2">{session.name}</span></h3>
                  <div className="text-[10px] text-slate-500 mt-1 flex gap-3 items-center"><Clock className="w-3 h-3" /> {new Date(session.timestamp).toLocaleString()}</div>
                </div>
              </div>
              <button onClick={(e) => { e.stopPropagation(); onDelete(session.id); }} className="p-2 text-slate-500 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>

            {expandedId === session.id && (
              <div className="p-6 bg-[#0b1121]/50 border-t border-slate-800 space-y-8 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-3">
                  <h4 className="text-indigo-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-2"><FileText className="w-3 h-3" /> Protocolos Maestros (MPP)</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <CollapsibleMPP title="MPP 1: Likeness Master" content={session.mpp1} icon={Shield} colorClass="bg-indigo-600" id={session.id} copiedId={copiedId} copyToClipboard={copyToClipboard} />
                    <CollapsibleMPP title="MPP 2: Reinforced Directive" content={session.mpp2} icon={Cpu} colorClass="bg-amber-600" id={session.id} copiedId={copiedId} copyToClipboard={copyToClipboard} />
                    <CollapsibleMPP title="MPP 3: Posture Only" content={session.mpp3} icon={Activity} colorClass="bg-emerald-600" id={session.id} copiedId={copiedId} copyToClipboard={copyToClipboard} />
                    <CollapsibleMPP title="MPP 4: Posture & Quality" content={session.mpp4} icon={Focus} colorClass="bg-violet-600" id={session.id} copiedId={copiedId} copyToClipboard={copyToClipboard} />
                    <CollapsibleMPP title="MPP 5: Full Master (Env)" content={session.mpp5} icon={Ghost} colorClass="bg-rose-600" id={session.id} copiedId={copiedId} copyToClipboard={copyToClipboard} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-emerald-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-2"><Layers className="w-3 h-3" /> Análisis por Zona</h4>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {session.analyses.map((an, i) => (
                        <div key={i} className="bg-[#1e293b] rounded-xl border border-slate-700/50 p-4 space-y-3">
                          <div className="text-[10px] font-bold text-slate-300 uppercase">{an.partName}</div>
                          <div className="text-xs text-slate-400 italic bg-slate-800/30 p-2 rounded-lg border-l-2 border-slate-600 leading-relaxed">"{an.visualDescription}"</div>
                          <div className="relative group mt-2">
                              <pre className="bg-[#0f172a] p-3 rounded-lg border border-slate-700 text-[10px] font-mono text-emerald-400 whitespace-pre-wrap break-words">{an.prompt}</pre>
                              <button onClick={() => copyToClipboard(an.prompt, `p-${session.id}-${i}`)} className="absolute top-2 right-2 p-1 bg-slate-700 rounded opacity-0 group-hover:opacity-100 transition-all">
                                {copiedId === `p-${session.id}-${i}` ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-white" />}
                              </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ArchiveView;
