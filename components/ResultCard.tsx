import React from 'react';
import { VitaminMetric, HealthStatus } from '../types';
import { CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

interface ResultCardProps {
  metric: VitaminMetric;
  delay?: number;
}

export const ResultCard: React.FC<ResultCardProps> = ({ metric, delay = 0 }) => {
  const getStatusColor = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.NORMAL: return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case HealthStatus.LOW: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case HealthStatus.CRITICAL: return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const getStatusIcon = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.NORMAL: return <CheckCircle2 className="w-5 h-5" />;
      case HealthStatus.LOW: return <AlertTriangle className="w-5 h-5" />;
      case HealthStatus.CRITICAL: return <AlertOctagon className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  return (
    <div 
      className="relative overflow-hidden bg-card border border-slate-700/50 rounded-2xl p-6 transition-all duration-500 hover:border-slate-600"
      style={{ animation: `fadeInUp 0.5s ease-out ${delay}s backwards` }}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{metric.name}</h3>
          <p className="text-xs text-slate-400 mt-1">Serum Concentration</p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(metric.status)}`}>
          {getStatusIcon(metric.status)}
          {metric.status}
        </div>
      </div>

      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-4xl font-bold text-white tracking-tight">{metric.value}</span>
        <span className="text-sm text-slate-400">{metric.unit}</span>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed">
        {metric.description}
      </p>

      {/* Background Decor */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};