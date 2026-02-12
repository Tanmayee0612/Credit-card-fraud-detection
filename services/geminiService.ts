
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, RiskLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FRAUD_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    status: { type: Type.STRING, description: "Either 'SAFE' or 'FRAUD'" },
    riskLevel: { type: Type.STRING, description: "LOW, MEDIUM, or HIGH" },
    probability: { type: Type.NUMBER, description: "0 to 1 value representing the model's confidence" },
    redFlags: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Human-readable explanations of specific anomalies detected"
    },
    featureContributions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          feature: { type: Type.STRING, description: "The specific transaction attribute" },
          weight: { type: Type.NUMBER, description: "Contribution value (-1 to 1)" }
        },
        required: ["feature", "weight"]
      }
    }
  },
  required: ["status", "riskLevel", "probability", "redFlags", "featureContributions"]
};

export const analyzeTransaction = async (
  amount: number, 
  merchant: string,
  location: string,
  locationRisk: number, 
  merchantRisk: number, 
  pinAttempts: number
): Promise<Partial<Transaction>> => {
  const systemInstruction = `
    You are an AI core for a fintech banking system. Your task is to perform fraud detection analysis.
    
    STRICT RISK LEVEL RULES based on Amount (INR):
    - Amount <= 1,00,000 (1 Lakh): Set riskLevel to 'LOW' (Green state).
    - Amount > 1,00,000 AND < 10,00,000: Set riskLevel to 'MEDIUM' (Yellow state).
    - Amount >= 10,00,000 (10 Lakhs): Set riskLevel to 'HIGH' (Red state) and status to 'FRAUD' unless there are extreme counter-indicators.
    
    Operating Environment: India (INR).
    Standard Home Location: Hyderabad, India.
    
    Logic:
    - Failed PIN attempts significantly increase probability of FRAUD.
    - Locations outside of the user's primary hub (Hyderabad) should be flagged.
    - Large amounts (>10L) are automatically suspicious.
    
    You must provide high-fidelity fraud classification and Explainable AI (XAI) reasoning.
  `;

  const prompt = `
    Perform classification for:
    - Recipient: ${merchant}
    - Merchant Risk Index: ${merchantRisk}
    - Access Point (Location): ${location}
    - Value: ₹${amount.toLocaleString('en-IN')}
    - Security Events: ${pinAttempts} failed PIN attempts.

    Follow the specific threshold rules for riskLevel. Determine if this is FRAUD or SAFE.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: FRAUD_ANALYSIS_SCHEMA,
      },
    });

    const result = JSON.parse(response.text);
    return {
      status: result.status as 'SAFE' | 'FRAUD',
      riskLevel: result.riskLevel as RiskLevel,
      probability: result.probability,
      explanation: {
        redFlags: result.redFlags,
        featureContributions: result.featureContributions
      }
    };
  } catch (error) {
    console.error("DeepSense AI Engine Error:", error);
    // Hardcoded fallback logic following user's rules
    let fallbackRisk = RiskLevel.LOW;
    let fallbackStatus: 'SAFE' | 'FRAUD' = 'SAFE';
    if (amount >= 1000000) { fallbackRisk = RiskLevel.HIGH; fallbackStatus = 'FRAUD'; }
    else if (amount > 100000) { fallbackRisk = RiskLevel.MEDIUM; }
    
    return {
      status: fallbackStatus,
      riskLevel: fallbackRisk,
      probability: 0.1,
      explanation: {
        redFlags: ["Heuristic processing used due to network timeout"],
        featureContributions: []
      }
    };
  }
};
