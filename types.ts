export enum AppState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  CONNECTED = 'CONNECTED',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR',
  HISTORY = 'HISTORY'
}

export interface SensorData {
  r: number;
  g: number;
  b: number;
  timestamp: number;
}

export enum HealthStatus {
  NORMAL = 'Normal',
  LOW = 'Low',
  CRITICAL = 'Critical',
  UNKNOWN = 'Unknown'
}

export interface VitaminMetric {
  name: string;
  value: number;
  unit: string;
  status: HealthStatus;
  description: string;
}

export interface AnalysisResult {
  vitaminA: VitaminMetric;
  vitaminE: VitaminMetric;
  overallHealthScore: number;
  analysisSummary: string;
  recommendations: string[];
  anomaliesDetected: boolean;
  anomalyReason?: string;
}

export interface DeviceInfo {
  name: string;
  id: string;
  batteryLevel: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  result: AnalysisResult;
  deviceName: string;
}