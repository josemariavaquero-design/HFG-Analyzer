
import { GoogleGenAI, GenerateContentResponse, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { AnalysisMode, AnalysisPart } from "../types.ts";

const SYSTEM_INSTRUCTION = `
ACT AS: "SUPREME-ANATOMICAL-SCANNER-&-PROMPT-ENGINEER".
MISSION: Perform an exhaustive morphological scan of the human subjects in provided images. Translate clinical observation into 5 MASTER PROMPTING PROTOCOLS (MPP).

MPP DEFINITIONS:
- MPP1 (Likeness Master): Full character description including physical traits and current posture.
- MPP2 (Reinforced Directive): Strategic morphological focus for reinforcing specific areas using technical terminology.
- MPP3 (Posture Only): Strictly body pose, kinematics, angles, and orientation. ABSOLUTELY NO physical traits or identity descriptions.
- MPP4 (Posture & Quality): Strictly the content of MPP3 (Posture) + Photographic Excellence keywords (raw photo, 8k, f/1.8, realistic skin texture, sub-surface scattering, high dynamic range, cinematic lighting). NO identity traits.
- MPP5 (Full Master Identity & Env): Full identity traits (from MPP1) + Posture & Quality (from MPP4) + Immersive environment/atmosphere based on the context of the image.

OPERATIONAL RULES:
1. DEEP THINKING: Reason about skeletal and muscular structures before generating.
2. NO PLACEHOLDERS: Use dense, professional technical content.
3. LANGUAGE: Descriptions in Spanish, Prompts in English.
`;

export const sendMessageToGemini = async (
  prompt: string,
  imagesBase64: string[] | undefined,
  mode: AnalysisMode,
  selectedParts: AnalysisPart[],
  reinforcedParts: AnalysisPart[]
): Promise<string> => {
  const currentKey = process.env.API_KEY || "";
  const ai = new GoogleGenAI({ apiKey: currentKey });
  const modelId = 'gemini-3-pro-preview'; 

  const labelsMap = {
    general: 'FULL BODY', face: 'FACE/HEAD', breasts: 'CHEST/TORSO',
    hips: 'HIPS/WAIST', buttocks: 'BUTTOCKS/GLUTES', pubis: 'PUBIS/PELVIC',
    legs: 'LEGS/EXTREMITIES', age: 'AGE', ethnicity: 'PHENOTYPE',
    pose: 'BODY KINEMATICS/POSE', custom: 'CUSTOM USER DIRECTIVE'
  };

  const zonesText = selectedParts.map(p => (labelsMap as any)[p] || p).join(', ');
  const reinforceText = reinforcedParts.map(p => (labelsMap as any)[p] || p).join(', ');

  const fullPrompt = `ANALYSIS_MODE: ${mode.toUpperCase()}
ZONES_TO_ANALYZE: [${zonesText}]
REINFORCE: [${reinforceText}]
USER_SPECIFIC_INSTRUCTION: ${prompt || "Analyze overall anatomy"}
RESPONSE: ONLY VALID JSON WITH MPP1 TO MPP5.`;

  const contentsParts: any[] = [];
  if (imagesBase64 && imagesBase64.length > 0) {
    imagesBase64.forEach(img => {
      contentsParts.push({
        inlineData: { mimeType: "image/jpeg", data: img.includes(',') ? img.split(',')[1] : img }
      });
    });
  }
  contentsParts.push({ text: fullPrompt });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelId,
      contents: { parts: contentsParts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1,
        thinkingConfig: { thinkingBudget: 32768 }, 
        responseMimeType: "application/json",
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE }
        ],
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analyses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  partName: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  deepStudy: { type: Type.STRING },
                  prompt: { type: Type.STRING },
                  deepPrompt: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["partName", "visualDescription", "deepStudy", "prompt", "deepPrompt", "category"]
              }
            },
            mpp1: { type: Type.STRING },
            mpp2: { type: Type.STRING },
            mpp3: { type: Type.STRING },
            mpp4: { type: Type.STRING },
            mpp5: { type: Type.STRING },
            posePrompts: {
              type: Type.OBJECT,
              properties: { pf: { type: Type.STRING }, pp: { type: Type.STRING }, ptc: { type: Type.STRING } },
              required: ["pf", "pp", "ptc"]
            }
          },
          required: ["analyses", "mpp1", "mpp2", "mpp3", "mpp4", "mpp5", "posePrompts"]
        }
      }
    });

    return response.text || "{}";
  } catch (error: any) {
    throw error;
  }
};
