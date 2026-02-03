import React from 'react';
import { FlightResult } from '../types';

interface FlightCardProps {
  data: FlightResult | null;
  label: string;
  isBest?: boolean;
}

export const FlightCard: React.FC<FlightCardProps> = ({ data, label, isBest }) => {
  if (!data || !data.found) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 opacity-50">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</h3>
        <p className="text-slate-500 italic">Nenhum dado ainda</p>
      </div>
    );
  }

  return (
    <div className={`bg-slate-800 rounded-xl p-6 border ${isBest ? 'border-emerald-500 shadow-lg shadow-emerald-900/20' : 'border-slate-700'}`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className={`text-sm font-semibold uppercase tracking-wider ${isBest ? 'text-emerald-400' : 'text-slate-400'}`}>
          {label}
        </h3>
        {isBest && (
          <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-1 rounded-full font-medium">
            Melhor Preço
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1 mb-2">
        <span className="text-sm text-slate-400 font-medium">{data.currency}</span>
        <span className="text-4xl font-bold text-white tracking-tight">
          {data.price.toLocaleString('pt-BR')}
        </span>
      </div>

      <div className="space-y-2 mt-4">
        <div className="flex items-center gap-2 text-slate-300 text-sm">
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span className="font-medium">{data.airline || 'Companhia Variada'}</span>
        </div>
        
        <div className="flex items-center gap-2 text-slate-300 text-sm">
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{data.flightDates || 'Datas flexíveis em Nov/2026'}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700">
        <p className="text-xs text-slate-400 leading-relaxed">
          {data.details}
        </p>
      </div>
    </div>
  );
};