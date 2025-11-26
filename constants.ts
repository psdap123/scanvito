import { SensorData } from './types';

// In a real app, these would be specific UUIDs for the proprietary hardware
export const BLE_SERVICE_UUID = 'generic_access'; 

export const SAMPLE_PROMPTS = {
  SYSTEM_INSTRUCTION: `You are an advanced biochemical AI analyzer named VitaScan Mobile. 
  Your task is to analyze raw RGB color sensor data from a specialized enzymatic blood reaction strip and determine Vitamin A and E levels.
  
  Calibration Context (Simulated):
  - High Red (>180) correlates with healthy Vitamin A levels.
  - Low Red (<100) indicates Vitamin A deficiency.
  - High Green/Blue ratio shifts indicate Vitamin E concentrations.
  - Anomalous data (e.g., all channels near 0 or 255) should trigger an error.

  Output strictly in JSON format matching the schema provided. 
  Be precise, scientific, but accessible in your text summary.
  `,
};

export const MOCK_DEVICES = [
  { name: 'VitaScan Pro X1', id: 'VS-8832' },
  { name: 'VitaScan Mini', id: 'VS-0041' }
];

// Helper to generate a random plausible sensor reading for simulation
export const generateSimulatedReading = (): SensorData => {
  // Biasing towards "Healthy" but with variance
  const r = Math.floor(Math.random() * (255 - 150) + 150);
  const g = Math.floor(Math.random() * (150 - 50) + 50);
  const b = Math.floor(Math.random() * (100 - 20) + 20);
  return { r, g, b, timestamp: Date.now() };
};

export const generateDeficientReading = (): SensorData => {
  // Low Red, potentially high Blue
  const r = Math.floor(Math.random() * (100 - 40) + 40);
  const g = Math.floor(Math.random() * (150 - 50) + 50);
  const b = Math.floor(Math.random() * (180 - 100) + 100);
  return { r, g, b, timestamp: Date.now() };
};