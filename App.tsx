import React, { useState, useEffect } from 'react';
import { 
  Bluetooth, 
  Activity, 
  ChevronRight, 
  RefreshCw, 
  ShieldCheck, 
  Thermometer, 
  Battery, 
  Zap,
  FileText,
  AlertOctagon,
  Clock,
  Trash2,
  Calendar,
  ArrowUpDown,
  ChevronLeft
} from 'lucide-react';
import { AppState, DeviceInfo, AnalysisResult, SensorData, HealthStatus, HistoryItem } from './types';
import { bluetoothService } from './services/bluetoothService';
import { analyzeSensorData } from './services/geminiService';
import { storageService } from './services/storageService';
import { Button } from './components/Button';
import { ResultCard } from './components/ResultCard';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  // --- Effects ---

  useEffect(() => {
    setHistory(storageService.getHistory());
  }, []);

  // --- Handlers ---

  const handleConnect = async () => {
    setAppState(AppState.SCANNING);
    try {
      const connectedDevice = await bluetoothService.connect();
      setDevice(connectedDevice);
      setAppState(AppState.CONNECTED);
    } catch (err) {
      setErrorMsg("Failed to connect to device. Please ensure Bluetooth is enabled.");
      setAppState(AppState.ERROR);
    }
  };

  const handleStartAnalysis = async () => {
    if (!device) return;
    setAppState(AppState.ANALYZING);
    try {
      // 1. Get Data from Bluetooth (Simulated or Real)
      const data = await bluetoothService.scanForData();
      setSensorData(data);

      // 2. Send to Gemini for Interpretation
      const result = await analyzeSensorData(data);
      setAnalysis(result);
      
      // 3. Save to History
      const newItem = storageService.saveAnalysis(result, device.name);
      setHistory(prev => [newItem, ...prev]);

      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      setErrorMsg("Analysis interrupted. Sensor data corrupted or API unreachable.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    // If we have a connected device, go back to connected state
    if (device && device.id !== 'History Record') {
      setAppState(AppState.CONNECTED);
    } else {
      // If viewing history or disconnected, go to IDLE
      setAppState(AppState.IDLE);
      setDevice(null);
    }
    setAnalysis(null);
    setSensorData(null);
  };

  const handleDisconnect = () => {
    bluetoothService.disconnect();
    setDevice(null);
    setAppState(AppState.IDLE);
    setAnalysis(null);
  };

  const handleViewHistory = () => {
    setAppState(AppState.HISTORY);
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all past results?')) {
      storageService.clearHistory();
      setHistory([]);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setAnalysis(item.result);
    // Mock a device for display purposes in the results view
    setDevice({
      name: item.deviceName,
      id: 'History Record',
      batteryLevel: 0
    });
    setAppState(AppState.RESULTS);
  };

  const getSortedHistory = () => {
    return [...history].sort((a, b) => {
      return sortDesc 
        ? b.timestamp - a.timestamp 
        : a.timestamp - b.timestamp;
    });
  };

  // --- Views ---

  const renderHeader = () => (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-dark/80 border-b border-slate-800">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => appState !== AppState.ANALYZING && handleReset()}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white hidden sm:block">VitaScan <span className="text-primary">Mobile</span></span>
        </div>
        
        <div className="flex items-center gap-3">
          {appState !== AppState.HISTORY && appState !== AppState.ANALYZING && (
            <button 
              onClick={handleViewHistory}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="History"
            >
              <Clock className="w-5 h-5" />
            </button>
          )}

          {device && device.id !== 'History Record' && (
            <div className="flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-medium text-slate-300 hidden sm:block">{device.name}</span>
              <div className="flex items-center gap-1 text-xs text-slate-400 border-l border-slate-700 pl-3">
                <Battery className="w-3 h-3" />
                {device.batteryLevel}%
              </div>
              <button onClick={handleDisconnect} className="ml-2 text-slate-400 hover:text-white">
                 <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );

  const renderHistoryView = () => {
    const sortedHistory = getSortedHistory();

    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setAppState(AppState.IDLE)} 
              className="p-2 -ml-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-white">Analysis History</h1>
          </div>
          <div className="flex items-center gap-2">
             <button 
               onClick={() => setSortDesc(!sortDesc)}
               className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700"
             >
               <ArrowUpDown className="w-3 h-3" />
               {sortDesc ? 'Newest' : 'Oldest'}
             </button>
             {history.length > 0 && (
               <button 
                 onClick={handleClearHistory}
                 className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                 title="Clear History"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
             )}
          </div>
        </div>

        {sortedHistory.length === 0 ? (
          <div className="text-center py-20 bg-card border border-slate-700/50 rounded-2xl border-dashed">
            <Clock className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-300">No History Found</h3>
            <p className="text-slate-500 mt-1">Previous analysis results will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedHistory.map((item) => (
              <div 
                key={item.id}
                onClick={() => handleSelectHistoryItem(item)}
                className="group bg-card hover:bg-slate-800 border border-slate-700/50 hover:border-primary/50 rounded-xl p-4 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
                      item.result.overallHealthScore > 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                      item.result.overallHealthScore > 50 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {item.result.overallHealthScore}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <h4 className="font-medium text-slate-200 group-hover:text-white transition-colors">
                        {item.deviceName} Analysis
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                        Vit A: {item.result.vitaminA.status} • Vit E: {item.result.vitaminE.status}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderConnectView = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="relative mb-8 group">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:bg-primary/30 transition-all duration-500"></div>
        <div className="relative w-32 h-32 bg-card border border-slate-700 rounded-full flex items-center justify-center shadow-2xl">
          <Bluetooth className="w-12 h-12 text-primary" />
        </div>
      </div>
      
      <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Connect Your Device</h1>
      <p className="text-slate-400 max-w-md mb-8 leading-relaxed">
        Ensure your VitaScan sensor is turned on and within range. 
        We use advanced AI to interpret your biochemical markers in real-time.
      </p>

      <Button 
        onClick={handleConnect} 
        isLoading={appState === AppState.SCANNING}
        icon={<Bluetooth className="w-4 h-4" />}
        className="w-full sm:w-auto min-w-[200px]"
      >
        {appState === AppState.SCANNING ? 'Searching...' : 'Scan for Devices'}
      </Button>
      
      <p className="mt-6 text-xs text-slate-500">
        Demo Mode: If no device is found, a simulation will run automatically.
      </p>
    </div>
  );

  const renderConnectedView = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="w-full max-w-md bg-card border border-slate-700/50 rounded-2xl p-8 text-center relative overflow-hidden">
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        
        <div className="relative z-10">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Ready to Analyze</h2>
          <p className="text-sm text-slate-400 mb-8">
            Device calibrated successfully. Insert a fresh reactive strip into the sensor and click Start.
          </p>

          <Button 
            onClick={handleStartAnalysis} 
            className="w-full py-4 text-base"
            icon={<Activity className="w-5 h-5" />}
          >
            Start Blood Analysis
          </Button>
        </div>
      </div>
    </div>
  );

  const renderAnalyzingView = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="relative w-64 h-64 mb-8 flex items-center justify-center">
         {/* Multiple spinning rings for high-tech feel */}
        <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
        <div className="absolute inset-0 border-t-4 border-primary rounded-full animate-spin"></div>
        <div className="absolute inset-4 border-4 border-slate-800 rounded-full"></div>
        <div className="absolute inset-4 border-r-4 border-secondary rounded-full animate-spin-slow"></div>
        
        <div className="flex flex-col items-center animate-pulse">
           <Thermometer className="w-8 h-8 text-white mb-2" />
           <span className="text-xs font-mono text-primary">READING SENSOR</span>
        </div>
      </div>
      
      <h2 className="text-xl font-medium text-white mb-2">Processing Spectrum Data</h2>
      <p className="text-slate-500 text-sm">Gemini AI is interpreting biochemical markers...</p>
    </div>
  );

  const renderResultsView = () => {
    if (!analysis) return null;

    const isHistoryView = device?.id === 'History Record';

    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
        
        {/* Header Summary */}
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 {isHistoryView && (
                   <button onClick={handleViewHistory} className="text-slate-400 hover:text-white flex items-center gap-1 text-sm transition-colors">
                     <ChevronLeft className="w-4 h-4" /> Back to History
                   </button>
                 )}
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {isHistoryView ? 'Historical Report' : 'Analysis Report'}
              </h1>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                 <span>ID: {device?.id}</span>
                 <span>•</span>
                 <span>{isHistoryView ? 'Recorded Result' : new Date().toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <div className="text-right">
                  <span className="block text-xs text-slate-400 uppercase tracking-wider">Health Score</span>
                  <span className={`text-2xl font-bold ${
                    analysis.overallHealthScore > 80 ? 'text-emerald-400' : 
                    analysis.overallHealthScore > 50 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {analysis.overallHealthScore}/100
                  </span>
               </div>
               {!isHistoryView && (
                 <>
                   <div className="h-10 w-px bg-slate-700"></div>
                   <Button variant="secondary" onClick={handleReset} icon={<RefreshCw className="w-4 h-4"/>}>
                      New Test
                   </Button>
                 </>
               )}
            </div>
        </div>

        {/* Anomalies Alert */}
        {analysis.anomaliesDetected && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-start gap-4">
            <AlertOctagon className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-rose-400">Anomaly Detected</h4>
              <p className="text-sm text-rose-200/80">{analysis.anomalyReason || "Irregular spectrum data. Results may be inaccurate."}</p>
            </div>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ResultCard metric={analysis.vitaminA} delay={0.1} />
          <ResultCard metric={analysis.vitaminE} delay={0.2} />
        </div>

        {/* AI Analysis Text */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            {/* Main Analysis */}
            <div className="lg:col-span-2 bg-card border border-slate-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-white">Clinical Assessment</h3>
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                <p>{analysis.analysisSummary}</p>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-card border border-slate-700/50 rounded-2xl p-6">
               <h3 className="text-lg font-semibold text-white mb-4">Recommendations</h3>
               <ul className="space-y-3">
                 {analysis.recommendations.map((rec, i) => (
                   <li key={i} className="flex gap-3 text-sm text-slate-300">
                     <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs font-mono text-primary border border-slate-700">
                       {i + 1}
                     </span>
                     <span>{rec}</span>
                   </li>
                 ))}
               </ul>
            </div>
        </div>

        {/* Raw Data Debug (Hidden in production, useful for demo) */}
        {!isHistoryView && sensorData && (
          <div className="mt-8 pt-8 border-t border-slate-800">
             <details className="text-xs text-slate-600 cursor-pointer">
               <summary>View Raw Sensor Spectrum Data</summary>
               <pre className="mt-2 p-4 bg-black/50 rounded-lg overflow-auto">
                 {JSON.stringify(sensorData, null, 2)}
               </pre>
             </details>
          </div>
        )}
      </div>
    );
  };

  const renderErrorView = () => (
     <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-6 text-rose-500">
          <AlertOctagon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Operation Failed</h2>
        <p className="text-slate-400 mb-6 max-w-sm mx-auto">{errorMsg || "An unexpected error occurred."}</p>
        <div className="flex gap-4">
           <Button variant="secondary" onClick={() => setAppState(AppState.IDLE)}>Back to Home</Button>
           <Button onClick={handleConnect}>Retry Connection</Button>
        </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-dark font-sans selection:bg-primary/30">
      {renderHeader()}
      
      <main className="max-w-7xl mx-auto w-full">
        {appState === AppState.IDLE && renderConnectView()}
        {appState === AppState.SCANNING && renderConnectView()}
        {appState === AppState.CONNECTED && renderConnectedView()}
        {appState === AppState.ANALYZING && renderAnalyzingView()}
        {appState === AppState.RESULTS && renderResultsView()}
        {appState === AppState.HISTORY && renderHistoryView()}
        {appState === AppState.ERROR && renderErrorView()}
      </main>

      {/* CSS for custom animations */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default App;