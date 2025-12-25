import React, { useState, useEffect } from 'react';
import { Camera, RefreshCw, Copy, Check, Hash, User, Info, Cpu, X, Languages, Sparkles, ShieldCheck } from 'lucide-react';
import { ArchiveSession } from '../types';

const ETHNICITIES = [
  { id:'nordic', es:'Nórdica / Escandinava', en:'Nordic / Scandinavian', keywords: ['nordic', 'scandinavian', 'blonde', 'blue eyes', 'pale'], names:['Rita','Anna','Liv','Ingrid','Eva','Freja','Astrid','Maja'] },
  { id:'slavic', es:'Eslava', en:'Slavic', keywords: ['slavic', 'eastern european', 'russian', 'polish', 'ukrainian'], names:['Olga','Irina','Katya','Mila','Nadia','Oksana','Alina','Daria'] },
  { id:'med', es:'Mediterránea', en:'Mediterranean', keywords: ['mediterranean', 'spanish', 'italian', 'greek', 'olive skin', 'brunette'], names:['Lucía','Clara','Elena','Nerea','Sara','Carmen','Irene'] },
  { id:'we', es:'Europa Occidental', en:'Western Europe', keywords: ['western european', 'french', 'german', 'british', 'caucasian'], names:['Sophie','Marie','Hannah','Laura','Emma','Julie','Claire'] },
];

const AGES = ['20–25', '30–35', '40–45'];

const NEGATIVE_PROMPTS = {
  es: "ropa, camiseta, vestido, tela, cuello, tirantes, glamour, retrato de belleza, CGI, render 3D, simetría perfecta, piel de porcelana, piel plástica, sobre-suavizado, editorial de moda, filtro Instagram, HDR, nitidez artificial, piel impecable, cara de muñeca",
  en: "clothes, shirt, dress, fabric, collar, straps, glam, beauty portrait, CGI, 3D render, perfect symmetry, porcelain skin, plastic skin, over-smoothed, fashion editorial, Instagram filter, HDR, artificial sharpness, flawless skin, doll face"
};

const SEEDREAM_LOCK_PROMPT = `Block the character's identity. All images must depict the same individual with identical facial anatomy, bone structure, proportions, age, ethnicity, and distinctive features. Nude. (Exactly one instance of the character must appear per image.) (Duplicates or multiple poses in the same frame are not allowed.) Freely vary poses, body posture, camera framing, and shot type at your discretion. Consider it as a single real person photographed multiple times. Alternate faces or deviations from identity are not permitted. Ultra-high image quality optimization: photorealistic rendering, natural subsurface scattering (SSS) on skin, physically-based lighting, accurate light falloff, realistic skin translucency and micro-detail, high dynamic range, 8K resolution, fine photographic grain, sharp focus with natural depth of field, no plastic or waxy skin, no CGI look, true-to-life texture fidelity, professional camera realism.`;

const LIB = {
  fore: ['low forehead','medium–high forehead','broad clear forehead','high forehead, slightly elongated skull'],
  jaw: ['soft jawline','angular jaw with softened edges','defined angular jaw','strong angular jaw, defined gonial angle'],
  chin: ['rounded chin','rounded but defined chin','short rounded chin','slightly pointed chin'],
  eyes: ['slightly wide-set eyes','average eye spacing','slightly close-set eyes','noticeably wide-set eyes'],
  ears: ['small ears close to head','average ears','slightly protruding ears'],
  mid: ['slightly longer mid-face','average mid-face','shorter mid-face'],
  eyeMouth: ['increased distance between eyes and mouth','average distance between eyes and mouth','slightly reduced distance between eyes and mouth'],
  nose: ['nose straight with subtle deviation','slightly short natural nose','mildly prominent straight nose'],
  lips: ['thin-to-medium lips','medium lips with natural edges','slightly thin lips'],
  brow: ['natural light brows','straight brows','softly arched brows'],
  asym: ['one eyelid slightly lower','uneven lip corner','subtle nasal septum deviation','one eyebrow slightly higher','slight mouth corner deviation'],
  hairTie: ['casually tied','low messy bun','loose tie with flyaways'],
  hairShine: ['uneven natural shine','subtle matte shine','mixed shine with flyaways'],
  freckles: ['very subtle occasional freckles','subtle freckles','no visible freckles'],
  undertone: ['subtle pink undertone','neutral undertone','cool undertone with slight blush'],
  gaze: ['calm restrained gaze','neutral direct gaze','introspective presence'],
};

const pick = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

interface PerchanceViewProps {
  injectedData?: ArchiveSession | null;
  onClearInjected?: () => void;
}

const PerchanceView: React.FC<PerchanceViewProps> = ({ injectedData, onClearInjected }) => {
  const [eth, setEth] = useState(ETHNICITIES[0].id);
  const [age, setAge] = useState(AGES[1]);
  const [seed, setSeed] = useState('');
  const [phase, setPhase] = useState<1 | 2>(1);
  const [activeTab, setActiveTab] = useState<'front' | 'three' | 'profile' | 'seedream'>('front');
  const [skeleton, setSkeleton] = useState<any>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lang, setLang] = useState<'es' | 'en'>('es');

  const generateSkeleton = () => {
    const newSkeleton = Object.keys(LIB).reduce((acc: any, key: string) => {
      acc[key] = pick((LIB as any)[key]);
      return acc;
    }, {});

    if (injectedData) {
      const analyses = injectedData.analyses;
      const faceAn = analyses.find(a => /rostro|cara|face/i.test(a.partName));
      const skinAn = analyses.find(a => /piel|skin|textura/i.test(a.partName));
      const ageAn = analyses.find(a => /edad|age|años/i.test(a.partName));
      const ethAn = analyses.find(a => /etnia|etnicidad|ethnicity|origen/i.test(a.partName));
      
      if (faceAn) newSkeleton.customFace = faceAn.visualDescription;
      if (skinAn) newSkeleton.customSkin = skinAn.visualDescription;
      
      if (ageAn) {
        const foundAge = AGES.find(a => ageAn.visualDescription.includes(a.split('–')[0]));
        if (foundAge) setAge(foundAge);
      }

      if (ethAn) {
        const desc = ethAn.visualDescription.toLowerCase();
        const foundEth = ETHNICITIES.find(e => e.keywords.some(k => desc.includes(k)));
        if (foundEth) {
          setEth(foundEth.id);
          newSkeleton.customEth = ethAn.visualDescription;
        }
      }
    }

    setSkeleton(newSkeleton);
    setPhase(1);
    setSeed('');
  };

  useEffect(() => {
    generateSkeleton();
  }, [injectedData]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const buildPrompt = (viewKey: string) => {
    if (!skeleton) return '';
    
    // Si estamos en la pestaña Seedream, devolvemos el prompt de bloqueo de identidad
    if (viewKey === 'seedream') {
       const ethnicityHeader = skeleton.customEth 
         ? `Phenotype: ${skeleton.customEth}.` 
         : `${ETHNICITIES.find(e => e.id === eth)?.en} features.`;
       
       const faceDesc = skeleton.customFace 
         ? `Facial anatomy: ${skeleton.customFace}` 
         : `Anatomy: ${skeleton.fore}, ${skeleton.jaw}, ${skeleton.chin}, ${skeleton.eyes}, ${skeleton.ears}`;

       return `${seed ? `[seed:${seed}] ` : ''}${SEEDREAM_LOCK_PROMPT}\n\nCharacter Base:\nAdult woman, approx ${age}. ${ethnicityHeader}\n${faceDesc}\nSkin: ${skeleton.customSkin || skeleton.undertone}`;
    }

    const seedPart = seed ? `[seed:${seed}] ` : '';
    const viewText = viewKey === 'front' ? 'frontal close-up headshot'
      : viewKey === 'three' ? 'three-quarter (3/4) close-up headshot'
      : 'profile close-up headshot (90° angle)';

    const faceDesc = skeleton.customFace 
      ? `– ${skeleton.customFace}` 
      : `– ${skeleton.fore}\n– ${skeleton.jaw}\n– ${skeleton.chin}\n– ${skeleton.eyes}\n– ${skeleton.ears}`;
    
    const skinDesc = skeleton.customSkin 
      ? `– ${skeleton.customSkin}` 
      : `– very fair skin with ${skeleton.undertone}, ${skeleton.freckles}`;

    const ethnicityHeader = skeleton.customEth 
      ? `Phenotype: ${skeleton.customEth}.` 
      : `${ETHNICITIES.find(e => e.id === eth)?.en} features.`;

    return `${seedPart}Hyperrealistic photographic portrait, ${viewText}, cropped just below collarbones. Bare shoulders, no clothing, natural visible skin. Adult woman, approx ${age}. ${ethnicityHeader} Distinct individual facial identity, non-generic face, not a model archetype.

Craniofacial structure:
${faceDesc}

Facial relationships:
– ${skeleton.eyeMouth}
– ${skeleton.mid}
– ${skeleton.nose}
– ${skeleton.lips}

Eyebrows: – ${skeleton.brow}
Natural asymmetry: – ${skeleton.asym}

Skin: ${skinDesc}, visible pores, micro texture, mild under-eye shadows.
Hair: – ash blonde, medium length, straight, ${skeleton.hairTie}, ${skeleton.hairShine}
Expression: – ${viewKey === 'front' ? skeleton.gaze : 'neutral gaze looking into distance'}, neutral mouth, no smile

Lighting: – soft 45° side light, minimal fill, cinematic realism
Technical: – full-frame DSLR, 85mm lens, f/2.4, shallow depth of field, fine photographic grain, 8k, natural sharpness.`;
  };

  const currentPrompt = buildPrompt(activeTab);
  const currentNegative = lang === 'es' ? NEGATIVE_PROMPTS.es : NEGATIVE_PROMPTS.en;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0f172a] overflow-hidden">
      <div className="h-16 border-b border-slate-800 flex items-center px-8 justify-between bg-[#0f172a]/80 backdrop-blur-md z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20"><Cpu className="w-6 h-6 text-white" /></div>
          <div>
            <h2 className="font-bold text-slate-100 uppercase tracking-tighter">Perchance Face Engine</h2>
            {injectedData && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-500/20 animate-pulse">
                  <Sparkles className="w-3 h-3" /> Datos inyectados de: {injectedData.name}
                </span>
                <button onClick={onClearInjected} className="text-[10px] text-slate-500 hover:text-red-400 underline transition-colors"><X className="w-3 h-3" /></button>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setLang(lang === 'es' ? 'en' : 'es')} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition-all border border-slate-700">
            <Languages className="w-4 h-4" /> {lang.toUpperCase()}
          </button>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${phase === 1 ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30' : 'bg-indigo-900/30 text-indigo-400 border border-indigo-500/30'}`}>
            {phase === 1 ? 'FASE 1: EXPLORACIÓN' : 'FASE 2: CONSISTENCIA'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 scrollbar-thin scrollbar-thumb-slate-700">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#131b2e] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-opacity"><Sparkles className="w-16 h-16 text-indigo-400" /></div>
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">Anatomía Generada</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Etnia Dominante</label>
                <div className="grid grid-cols-2 gap-2">
                  {ETHNICITIES.map(e => (
                    <button key={e.id} onClick={() => setEth(e.id)} className={`px-3 py-2 text-[10px] font-bold rounded-lg border transition-all ${eth === e.id ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'}`}>{e.es}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Rango de Edad</label>
                <div className="grid grid-cols-3 gap-2">
                  {AGES.map(a => (
                    <button key={a} onClick={() => setAge(a)} className={`px-3 py-2 text-[10px] font-bold rounded-lg border transition-all ${age === a ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'}`}>{a}</button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={generateSkeleton} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95">
              <RefreshCw className="w-4 h-4" /> RE-GENERAR ESTRUCTURA
            </button>
          </div>

          <div className="bg-[#131b2e] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2"><Hash className="w-3 h-3" /> Control de Consistencia (Seed)</h3>
            <div className="space-y-2">
              <input type="text" placeholder="Pega el seed de Perchance..." value={seed} onChange={(e) => setSeed(e.target.value)} className="w-full bg-[#0b1121] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-600 shadow-inner" />
              <button onClick={() => seed.trim() && setPhase(2)} disabled={!seed.trim()} className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-all disabled:opacity-30 border border-slate-700">APLICAR SEED</button>
            </div>
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-lg">
               <p className="text-[9px] text-slate-500 italic leading-relaxed">El seed garantiza que las vistas de Perfil y 3/4 correspondan al mismo rostro que te gustó en la Fase 1.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col space-y-6">
          <div className="flex gap-2">
            {(['front', 'three', 'profile', 'seedream'] as const).map(v => (
              <button key={v} onClick={() => setActiveTab(v)} className={`px-4 py-3 rounded-t-2xl text-[10px] font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === v ? 'bg-[#131b2e] text-indigo-400 border-indigo-500 shadow-xl' : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'}`}>
                {v === 'front' ? 'Frontal' : v === 'three' ? '3/4' : v === 'profile' ? 'Perfil' : 'Seedream 4.5'}
              </button>
            ))}
          </div>

          <div className="bg-[#131b2e] border border-slate-800 rounded-2xl rounded-tl-none p-8 flex flex-col gap-8 shadow-2xl relative">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                  {activeTab === 'seedream' ? <ShieldCheck className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                  {activeTab === 'seedream' ? 'Identity Lock Prompt (Seedream 4.5)' : 'Prompt Positivo (Perchance)'}
                </span>
                <button onClick={() => copyToClipboard(currentPrompt, 'pos')} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-indigo-900/20 active:scale-95">
                  {copiedId === 'pos' ? <><Check className="w-3 h-3" /> COPIADO</> : <><Copy className="w-3 h-3" /> COPIAR PROMPT</>}
                </button>
              </div>
              <div className="bg-[#0b1121] border border-slate-800 rounded-xl p-6 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 shadow-inner">
                <pre className="text-slate-300 text-xs font-mono whitespace-pre-wrap leading-relaxed">{currentPrompt}</pre>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate-800/50">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-2"><X className="w-3 h-3" /> Prompt Negativo (Obligatorio)</span>
                <button onClick={() => copyToClipboard(currentNegative, 'neg')} className="flex items-center gap-2 px-3 py-1.5 bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white rounded-lg text-[10px] font-bold transition-all active:scale-95">
                  {copiedId === 'neg' ? <><Check className="w-3 h-3" /> COPIADO</> : <><Copy className="w-3 h-3" /> COPIAR NEGATIVO</>}
                </button>
              </div>
              <div className="bg-red-950/10 border border-red-900/20 rounded-xl p-4 shadow-inner">
                <p className="text-slate-400 text-xs font-mono italic leading-relaxed">"{currentNegative}"</p>
              </div>
            </div>

            <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl flex items-start gap-4">
              <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-indigo-300">Flujo de Generación</h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  {activeTab === 'seedream' 
                    ? "Utiliza este prompt en Seedream 4.5 para mantener la identidad bloqueada del personaje generado previamente. Garantiza consistencia anatómica absoluta en múltiples imágenes."
                    : "Primero usa el prompt Frontal. Si te gusta el personaje, copia su seed en el panel izquierdo. Luego cambia a las pestañas 3/4 o Perfil y copia los nuevos prompts manteniendo el seed activo."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerchanceView;