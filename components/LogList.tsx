import React from 'react';
import { LogEntry } from '../types';

interface LogListProps {
  logs: LogEntry[];
}

export const LogList: React.FC<LogListProps> = ({ logs }) => {
  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex flex-col h-[400px]">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50">
        <h3 className="font-semibold text-white">Histórico de Buscas</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 ? (
          <p className="text-center text-slate-500 py-10">Nenhuma busca realizada ainda.</p>
        ) : (
          logs.slice().reverse().map((log) => (
            <div key={log.id} className="flex gap-3 text-sm border-b border-slate-700/50 pb-3 last:border-0 last:pb-0">
              <span className="text-slate-500 whitespace-nowrap font-mono text-xs mt-1">
                {log.timestamp.toLocaleTimeString()}
              </span>
              <div className="flex-1">
                <p className={`${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'success' ? 'text-emerald-400' : 'text-slate-300'
                }`}>
                  {log.message}
                </p>
                {log.result && log.result.found && (
                  <p className="text-slate-400 text-xs mt-1">
                    Encontrado: {log.result.currency} {log.result.price} ({log.result.airline})
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};