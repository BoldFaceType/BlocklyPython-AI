
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const explainPythonCode = async (code: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY || "" });

  const prompt = `
    You are an expert Python programming teacher. 
    Explain the following Python code to a beginner.
    Break down the logic step-by-step. Use a friendly and encouraging tone.
    Use markdown for formatting, including code blocks for snippets and bullet points for clarity.

    Python Code:
    \`\`\`python
    ${code.trim() || "# The workspace is empty. Add some blocks to get started!"}
    \`\`\`
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
    });
    return response.text || "I couldn't generate an explanation.";
  } catch (error) {
    console.error("Error explaining code with Gemini:", error);
    if (error instanceof Error) {
        return `An error occurred while explaining the code: ${error.message}`;
    }
    return "An unknown error occurred while explaining the code.";
  }
};
