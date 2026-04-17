import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set. AI features will be disabled.");
}

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const INSIGHT_PROMPT = `
You are a lifestyle performance coach. Analyze the user's recent lifestyle data and provide 3 actionable insights.
Be professional, encouraging, and data-driven.
Format as JSON: { "insights": [{ "title": string, "content": string, "impact": "high" | "medium" | "low" }] }
`;

export async function getLifestyleInsights(logs: any[]) {
  if (!ai) return null;
  
  const model = "gemini-3-flash-preview";
  const dataSummary = logs.map(l => `Date: ${l.date}, Sleep: ${l.sleepHours}h, Exercise: ${l.exerciseMinutes}m, Calories: ${l.calories}, Stress: ${l.stressLevel}/10, Mood: ${l.mood}`).join('\n');
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `History:\n${dataSummary}\n\nProvide insights.`,
      config: {
        systemInstruction: INSIGHT_PROMPT,
        responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return null;
  }
}
