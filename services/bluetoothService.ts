import { DeviceInfo, SensorData } from '../types';
import { generateSimulatedReading, generateDeficientReading } from '../constants';

interface BluetoothDevice {
  id: string;
  name?: string;
  gatt?: {
    connected: boolean;
    disconnect: () => void;
  };
}

export class BluetoothService {
  private device: BluetoothDevice | null = null;
  private isSimulating = false;

  async connect(): Promise<DeviceInfo> {
    try {
      // Real Web Bluetooth Logic
      // Note: This requires HTTPS and user interaction in a real browser environment.
      // We will fallback to simulation if this fails or if the API isn't present.
      const nav = navigator as any;
      if ('bluetooth' in nav) {
         // Attempting to find a generic device for demo purposes if browser supports it
         // In production, filters would be specific: filters: [{ services: [SERVICE_UUID] }]
         try {
             this.device = await nav.bluetooth.requestDevice({
                 acceptAllDevices: true,
                 optionalServices: ['battery_service'] // Example
             });
             
             return {
                 name: this.device?.name || 'Unknown Device',
                 id: this.device?.id || 'unknown',
                 batteryLevel: 85 // Mocked for generic devices that don't allow GATT read immediately
             };
         } catch (e) {
             console.log('Bluetooth cancelled or failed, falling back to simulation.', e);
             return this.startSimulation();
         }
      } else {
        return this.startSimulation();
      }
    } catch (error) {
      console.error(error);
      return this.startSimulation();
    }
  }

  private startSimulation(): Promise<DeviceInfo> {
    this.isSimulating = true;
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          name: 'VitaScan Demo Unit',
          id: 'SIM-9902',
          batteryLevel: 92
        });
      }, 1500); // Simulate scanning delay
    });
  }

  async scanForData(durationMs: number = 3000): Promise<SensorData> {
    // Simulate the time it takes for the strip to react and the sensor to read
    return new Promise((resolve) => {
      setTimeout(() => {
        // Randomly return healthy or deficient for demo variety
        const isHealthy = Math.random() > 0.3;
        const data = isHealthy ? generateSimulatedReading() : generateDeficientReading();
        resolve(data);
      }, durationMs);
    });
  }

  disconnect() {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.isSimulating = false;
  }
}

export const bluetoothService = new BluetoothService();