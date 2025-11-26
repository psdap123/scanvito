import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SensorData, AnalysisResult, HealthStatus } from "../types";
import { SAMPLE_PROMPTS } from "../constants";

// Schema definition for the expected JSON output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    vitaminA: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        value: { type: Type.NUMBER, description: "Concentration in ug/dL" },
        unit: { type: Type.STRING },
        status: { type: Type.STRING, enum: [HealthStatus.NORMAL, HealthStatus.LOW, HealthStatus.CRITICAL] },
        description: { type: Type.STRING }
      },
      required: ["name", "value", "unit", "status", "description"]
    },
    vitaminE: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        value: { type: Type.NUMBER, description: "Concentration in mg/L" },
        unit: { type: Type.STRING },
        status: { type: Type.STRING, enum: [HealthStatus.NORMAL, HealthStatus.LOW, HealthStatus.CRITICAL] },
        description: { type: Type.STRING }
      },
      required: ["name", "value", "unit", "status", "description"]
    },
    overallHealthScore: { type: Type.NUMBER, description: "Score from 0 to 100" },
    analysisSummary: { type: Type.STRING, description: "A brief paragraph summarizing the findings." },
    recommendations: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of actionable health suggestions." 
    },
    anomaliesDetected: { type: Type.BOOLEAN },
    anomalyReason: { type: Type.STRING }
  },
  required: ["vitaminA", "vitaminE", "overallHealthScore", "analysisSummary", "recommendations", "anomaliesDetected"]
};

export const analyzeSensorData = async (data: SensorData): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the following color sensor data from a Vitamin blood strip test.
    
    Sensor Readings:
    Red: ${data.r}
    Green: ${data.g}
    Blue: ${data.b}
    
    Interpret these values based on the simulated calibration curve provided in the system instructions.
    Convert the chromatic values into realistic concentration levels for Vitamin A (Retinol) and Vitamin E (Tocopherol).
    
    Provide a health status assessment and specific dietary or lifestyle recommendations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SAMPLE_PROMPTS.SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.4, // Lower temperature for more consistent/scientific results
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(resultText) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback safe error object if AI fails completely
    return {
      vitaminA: { name: "Vitamin A", value: 0, unit: "ug/dL", status: HealthStatus.UNKNOWN, description: "Analysis failed" },
      vitaminE: { name: "Vitamin E", value: 0, unit: "mg/L", status: HealthStatus.UNKNOWN, description: "Analysis failed" },
      overallHealthScore: 0,
      analysisSummary: "Failed to process data via AI. Please try again.",
      recommendations: ["Check internet connection", "Retry analysis"],
      anomaliesDetected: true,
      anomalyReason: "AI Service Unavailable"
    };
  }
};