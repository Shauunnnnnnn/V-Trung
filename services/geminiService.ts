import { GoogleGenAI, Type } from "@google/genai";
import { SmartTimerResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartTimer = async (userPrompt: string): Promise<SmartTimerResponse | null> => {
  try {
    const model = 'gemini-3-flash-preview';
    const response = await ai.models.generateContent({
      model,
      contents: `I need a timer for: ${userPrompt}. Suggest an appropriate duration in seconds, a short label, and a brief piece of advice or interesting fact related to the task.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            durationSeconds: { type: Type.INTEGER, description: "Duration in seconds" },
            label: { type: Type.STRING, description: "Short title for the timer" },
            advice: { type: Type.STRING, description: "Helpful advice or fact" }
          },
          required: ["durationSeconds", "label", "advice"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as SmartTimerResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};
