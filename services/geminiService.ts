
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const explainPythonCode = async (code: string): Promise<string> => {
  const prompt = `Explain this Python logic to a beginner. Focus on structural design. Use markdown: \n\n${code}`;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
    });
    return response.text || "Explanation unavailable.";
  } catch (e) { return "AI Service offline."; }
};

export const critiqueLogic = async (code: string): Promise<string> => {
  const prompt = `Act as a Senior Software Architect in the year 2026. Critique the logical structure of this Python code for:
    1. Scalability 
    2. Edge-case handling
    3. Human-AI collaboration readiness (Logic density)
    Format as a professional 'Architect Review' with a 'Logic Score: X/100' tag for special formatting.
    Code: \n\n${code}`;
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: { thinkingConfig: { thinkingBudget: 4000 } }
    });
    return response.text || "Critique unavailable.";
  } catch (e) { return "Architect API currently busy."; }
};
