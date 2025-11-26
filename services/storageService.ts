import { AnalysisResult, HistoryItem } from '../types';

const STORAGE_KEY = 'vitascan_history';

export const storageService = {
  getHistory: (): HistoryItem[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load history", e);
      return [];
    }
  },

  saveAnalysis: (result: AnalysisResult, deviceName: string): HistoryItem => {
    const history = storageService.getHistory();
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      result,
      deviceName
    };
    
    // Keep only last 50 records to save space
    const updated = [newItem, ...history].slice(0, 50);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newItem;
  },

  clearHistory: () => {
    localStorage.removeItem(STORAGE_KEY);
  }
};