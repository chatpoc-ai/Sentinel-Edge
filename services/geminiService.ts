import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedObjects: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of visible objects in the frame (e.g., person, car, fire, bag).",
    },
    threatLevel: {
      type: Type.STRING,
      enum: ["LOW", "MEDIUM", "HIGH"],
      description: "The assessed security threat level.",
    },
    isThreat: {
      type: Type.BOOLEAN,
      description: "True if a security anomaly or threat is detected (e.g., unauthorized person, weapon, fire, suspicious behavior).",
    },
    eventTitle: {
      type: Type.STRING,
      description: "Short title for the event if isThreat is true (e.g., 'Person Detected', 'Fire Hazard').",
    },
    description: {
      type: Type.STRING,
      description: "A concise 1-sentence description of the scene and any activity.",
    },
  },
  required: ["detectedObjects", "threatLevel", "isThreat", "description"],
};

export const analyzeFrame = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this CCTV security footage frame. Identify any objects, persons, or potential security threats. Be strict about safety."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
        systemInstruction: "You are an AI Sentinel. Analyze video frames for security monitoring. Detect people, vehicles, and hazards. Flag 'isThreat' as true if you see a person, fire, or weapon. Ignore standard office furniture unless damaged."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return a safe fallback
    return {
      detectedObjects: [],
      threatLevel: 'LOW',
      isThreat: false,
      description: "Analysis failed or service offline."
    };
  }
};