
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTemporalRiddle = async (level: number) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a challenging calendar riddle for level ${level}. 
    The riddle should describe a specific date in history or a logic puzzle about dates.
    Example: 'I was the day when the eagle landed in 1969. What day of the week was I?'
    Difficulty increases with level.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING, description: "The specific day of the week or date string" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "4 options including the correct one"
          },
          context: { type: Type.STRING, description: "Historical context for the player" }
        },
        required: ["question", "answer", "options", "context"]
      }
    }
  });

  return JSON.parse(response.text.trim());
};

export const generateAnomaly = async () => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generate a historical anomaly. Give me one real event from a specific date and one very plausible but fake event for the same date.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          realEvent: { type: Type.STRING },
          fakeEvent: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["date", "realEvent", "fakeEvent", "explanation"]
      }
    }
  });

  return JSON.parse(response.text.trim());
};
