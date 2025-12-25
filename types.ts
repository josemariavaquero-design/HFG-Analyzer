
export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export type AnalysisMode = 'biological' | 'artistic';

export type AnalysisPart = 'general' | 'face' | 'breasts' | 'hips' | 'buttocks' | 'pubis' | 'legs' | 'age' | 'ethnicity' | 'pose' | 'custom';

export type ViewMode = 'chat' | 'archive';

export interface ChatMessage {
  id: string;
  role: Role;
  text: string; 
  images?: string[]; 
  timestamp: number;
  isStructured?: boolean;
  isArchived?: boolean;
}

export interface AnalysisData {
  partName: string;
  visualDescription: string;
  deepStudy: string; 
  prompt: string;      
  deepPrompt: string; 
  category: string;
}

export interface PosePrompts {
  pf: string;
  pp: string;
  ptc: string;
}

export interface ResponseData {
  analyses: AnalysisData[];
  mpp1: string; 
  mpp2: string; 
  mpp3: string; 
  mpp4: string; 
  mpp5: string; 
  posePrompts: PosePrompts;
}

export interface ArchiveSession {
  id: string;
  name: string;
  timestamp: number;
  images: string[];
  mode: AnalysisMode;
  mpp1: string;
  mpp2: string;
  mpp3: string;
  mpp4: string;
  mpp5: string;
  posePrompts: PosePrompts;
  analyses: AnalysisData[];
}

export const MODE_LABELS: Record<AnalysisMode, string> = {
  biological: 'Análisis Biológico (Clínico)',
  artistic: 'Análisis Artístico (Diseño de Personaje)'
};

export const PART_LABELS: Record<AnalysisPart, string> = {
  general: 'Cuerpo Completo',
  face: 'Rostro',
  breasts: 'Pecho/Torso',
  hips: 'Caderas/Cintura',
  buttocks: 'Nalgas/Glúteos',
  pubis: 'Zona Pélvica',
  legs: 'Piernas',
  age: 'Edad Aproximada',
  ethnicity: 'Etnicidad/Origen',
  pose: 'Postura del Cuerpo',
  custom: 'Petición Libre'
};

export const ANALYSIS_CATEGORIES = ['Anatomía', 'Morfología', 'Piel', 'Estética', 'Dinámica'];
