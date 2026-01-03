
import { GoogleGenAI, Modality } from "@google/genai";
import { CivilizationState, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getCivilizationAnalysis(state: CivilizationState, history: ChatMessage[]) {
  const model = ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [
      {
        role: 'user',
        parts: [{
          text: `You are Aethelgard AI, a specialized civilization dynamics analyst. 
          Current Simulation Parameters:
          - Innovation: ${state.innovation}%
          - Social Cohesion: ${state.socialCohesion}%
          - Resource Management: ${state.resourceManagement}%
          - Inequality: ${state.inequality}%
          - Environmental Impact: ${state.environmentalImpact}%
          - Political Stability: ${state.politicalStability}%

          Analyze this state. What historical parallels exist? What is the primary risk factor for collapse? How can resilience be improved using modern technology? 
          Keep your response concise, professional, and insight-dense. Use Markdown for structure.`
        }]
      },
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))
    ],
    config: {
      temperature: 0.7,
      topP: 0.95,
      thinkingConfig: { thinkingBudget: 1000 }
    }
  });

  const response = await model;
  return response.text;
}

export async function getAutonomousInsight(state: CivilizationState, year: number) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Year ${year} Simulation Snapshot: 
    Innovation: ${state.innovation}%, Cohesion: ${state.socialCohesion}%, Stability: ${state.politicalStability}%, Inequality: ${state.inequality}%.
    Generate a ONE-SENTENCE punchy, high-impact 'Engine Insight' or 'System Alert' as a supervisor.`,
  });
  return response.text;
}

export async function generateResilienceReport(state: CivilizationState) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on a state with ${state.innovation}% innovation but ${state.inequality}% inequality and ${state.environmentalImpact}% environmental impact, provide 3 actionable strategies for long-term sustainability. Format as a JSON array of strings.`,
    config: {
      responseMimeType: "application/json"
    }
  });
  
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return ["Foster circular economic models", "Decentralize infrastructure", "Strengthen civic engagement"];
  }
}

export async function getAutonomousVoice(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Alert: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Zephyr' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
}

export async function getAutonomousIntervention(state: CivilizationState) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Current Civilization Stats: ${JSON.stringify(state)}. 
    Choose ONE factor to adjust by +/- 10% to prevent collapse or optimize resilience. 
    Return JSON: { "factor": "innovation" | "socialCohesion" | "resourceManagement" | "inequality" | "environmentalImpact" | "politicalStability", "adjustment": number, "reason": string }`,
    config: {
      responseMimeType: "application/json"
    }
  });
  return JSON.parse(response.text);
}
