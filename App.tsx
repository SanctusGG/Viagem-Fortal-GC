import React, { useState, useEffect, useRef, useCallback } from 'react';
import { searchFlightsWithGemini } from './services/gemini';
import { FlightResult, LogEntry, AppStatus } from './types';
import { Settings } from './components/Settings';
import { FlightCard } from './components/FlightCard';
import { LogList } from './components/LogList';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [intervalHours, setIntervalHours] = useState<number>(1);
  const [bestFlight, setBestFlight] = useState<FlightResult | null>(null);
  const [lastFlight, setLastFlight] = useState<FlightResult | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // Refs for timer management
  const timerRef = useRef<number | null>(null);
  // Ref for Wake Lock (screen keep awake)
  const wakeLockRef = useRef<any>(null);

  const addLog = (message: string, type: LogEntry['type'] = 'info', result?: FlightResult) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      message,
      type,
      result
    }]);
  };

  const sendNotification = (flight: FlightResult) => {
    if (Notification.permission === 'granted') {
      new Notification('Preço Baixo Encontrado! ✈️', {
        body: `R$ ${flight.price} - ${flight.airline}\n${flight.flightDates}`,
        icon: 'https://cdn-icons-png.flaticon.com/512/723/723955.png' // Generic plane icon
      });
    }
  };

  // Function to request Wake Lock (keeps screen on for background processing)
  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        addLog('Modo Background Ativo: Tela mantida ligada para garantir monitoramento.');
      } catch (err) {
        console.error(err);
        addLog('Aviso: Não foi possível ativar o bloqueio de tela. O app pode pausar se o celular bloquear.', 'error');
      }
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      } catch (err) {
        console.error(err);
      }
    }
  };

  const checkFlights = useCallback(async () => {
    setStatus(AppStatus.SEARCHING);
    addLog('Iniciando busca no Google Voos (via Gemini)...', 'info');

    const result = await searchFlightsWithGemini();

    setLastFlight(result);

    if (result.found) {
      addLog(`Preço encontrado: ${result.currency} ${result.price}`, 'success', result);

      // Update best flight logic
      setBestFlight(prevBest => {
        if (!prevBest || result.price < prevBest.price) {
          addLog('🔥 Novo menor preço encontrado!', 'success');
          sendNotification(result);
          return result;
        }
        return prevBest;
      });
    } else {
      addLog('Não foi possível obter um preço válido nesta tentativa.', 'error');
    }

    setStatus(AppStatus.WAITING);
  }, []);

  const startMonitoring = async () => {
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    // Activate Wake Lock to ensure app runs "in background" (prevents sleep)
    await requestWakeLock();

    addLog(`Monitoramento iniciado. Próxima busca em instantes.`);
    checkFlights(); // Run immediately first time
    
    // Schedule next runs
    const ms = intervalHours * 60 * 60 * 1000;
    timerRef.current = setInterval(checkFlights, ms);
  };

  const stopMonitoring = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    await releaseWakeLock();
    setStatus(AppStatus.IDLE);
    addLog('Monitoramento pausado.', 'info');
  };

  const toggleMonitoring = () => {
    if (status === AppStatus.IDLE) {
      startMonitoring();
    } else {
      stopMonitoring();
    }
  };

  // Re-acquire wake lock if visibility changes (user comes back to tab)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && status !== AppStatus.IDLE && !wakeLockRef.current) {
        await requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [status]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      releaseWakeLock();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Viagem Fortaleza
            </h1>
            <p className="text-slate-400 mt-1">
              BH (CNF) ⇄ Fortaleza (FOR) • Nov 2026 • 20 Dias
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`h-3 w-3 rounded-full ${status === AppStatus.IDLE ? 'bg-slate-500' : 'bg-emerald-500 animate-pulse'}`}></span>
            <span className="text-sm font-medium text-slate-300">
              {status === AppStatus.IDLE ? 'Parado' : status === AppStatus.SEARCHING ? 'Buscando...' : `Aguardando ${intervalHours}h`}
            </span>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FlightCard 
            label="Melhor Preço Encontrado" 
            data={bestFlight} 
            isBest={true} 
          />
          <FlightCard 
            label="Última Verificação" 
            data={lastFlight} 
            isBest={false} 
          />
        </div>

        {/* Controls */}
        <Settings 
          intervalHours={intervalHours} 
          setIntervalHours={setIntervalHours} 
          status={status}
          onToggle={toggleMonitoring}
        />

        {/* Logs */}
        <LogList logs={logs} />

      </div>
    </div>
  );
};

export default App;