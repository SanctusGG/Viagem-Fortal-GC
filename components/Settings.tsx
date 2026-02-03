import React from 'react';
import { AppStatus } from '../types';

interface SettingsProps {
  intervalHours: number;
  setIntervalHours: (h: number) => void;
  status: AppStatus;
  onToggle: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ intervalHours, setIntervalHours, status, onToggle }) => {
  const isRunning = status !== AppStatus.IDLE;

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <h2 className="text-lg font-bold text-white mb-4">Configuração do Monitoramento</h2>
      
      <div className="flex flex-col md:flex-row gap-6 items-end md:items-center">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Intervalo de busca (horas)
          </label>
          <input
            type="number"
            min="1"
            max="24"
            disabled={isRunning}
            value={intervalHours}
            onChange={(e) => setIntervalHours(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          />
        </div>

        <button
          onClick={onToggle}
          className={`w-full md:w-auto px-8 py-3 rounded-lg font-semibold text-white transition-all shadow-lg transform active:scale-95 ${
            isRunning 
              ? 'bg-red-500 hover:bg-red-600 shadow-red-900/20' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20'
          }`}
        >
          {isRunning ? 'Parar Monitoramento' : 'Iniciar Monitoramento'}
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>A aba deve permanecer aberta para o monitoramento funcionar.</span>
      </div>
    </div>
  );
};