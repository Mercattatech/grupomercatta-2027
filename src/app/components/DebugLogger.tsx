import { useState, useEffect } from 'react';
import { X, Terminal, Trash2 } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'request' | 'response' | 'error' | 'info';
  method?: string;
  url?: string;
  status?: number;
  headers?: Record<string, string>;
  body?: any;
  message?: string;
}

declare global {
  interface Window {
    __DEBUG_LOGS__: LogEntry[];
    __ADD_DEBUG_LOG__: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  }
}

export function DebugLogger() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    // Initialize global debug logger
    if (!window.__DEBUG_LOGS__) {
      window.__DEBUG_LOGS__ = [];
    }

    window.__ADD_DEBUG_LOG__ = (log) => {
      const newLog: LogEntry = {
        ...log,
        id: `${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString()
      };
      
      window.__DEBUG_LOGS__.push(newLog);
      setLogs([...window.__DEBUG_LOGS__]);
      
      // Keep only last 100 logs
      if (window.__DEBUG_LOGS__.length > 100) {
        window.__DEBUG_LOGS__.shift();
      }

      // Log to console as well
      console.log(`[DEBUG ${log.type.toUpperCase()}]`, log);
    };

    // Load existing logs
    setLogs([...window.__DEBUG_LOGS__]);

    // Listen for storage events (logs from other tabs)
    const interval = setInterval(() => {
      if (window.__DEBUG_LOGS__.length !== logs.length) {
        setLogs([...window.__DEBUG_LOGS__]);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [logs.length]);

  useEffect(() => {
    if (autoScroll && isOpen) {
      const container = document.getElementById('debug-logs-container');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  }, [logs, autoScroll, isOpen]);

  const clearLogs = () => {
    window.__DEBUG_LOGS__ = [];
    setLogs([]);
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'request': return 'text-blue-600';
      case 'response': return 'text-green-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusColor = (status?: number) => {
    if (!status) return 'text-gray-600';
    if (status >= 200 && status < 300) return 'text-green-600';
    if (status >= 400 && status < 500) return 'text-yellow-600';
    if (status >= 500) return 'text-red-600';
    return 'text-gray-600';
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-[9999] bg-purple-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-purple-700 flex items-center gap-2"
        title="Abrir Debug Logger"
      >
        <Terminal size={20} />
        <span className="font-semibold">Debug ({logs.length})</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 z-[9999] w-full md:w-2/3 lg:w-1/2 h-96 bg-black/95 text-white shadow-2xl border-t-4 border-purple-600">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/20">
        <div className="flex items-center gap-2">
          <Terminal size={20} className="text-purple-400" />
          <h3 className="font-semibold">Debug Logger ({logs.length} logs)</h3>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="rounded"
            />
            Auto-scroll
          </label>
          <button
            onClick={clearLogs}
            className="p-2 hover:bg-white/10 rounded"
            title="Limpar logs"
          >
            <Trash2 size={18} />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/10 rounded"
            title="Fechar"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Logs Container */}
      <div
        id="debug-logs-container"
        className="h-[calc(100%-56px)] overflow-y-auto font-mono text-xs p-3 space-y-2"
      >
        {logs.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            Nenhum log ainda. Faça uma requisição para ver os logs aparecerem aqui.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="bg-white/5 border border-white/10 rounded p-2 hover:bg-white/10 transition-colors"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${getLogColor(log.type)}`}>
                    {log.type.toUpperCase()}
                  </span>
                  {log.method && (
                    <span className="text-yellow-400 font-semibold">
                      {log.method}
                    </span>
                  )}
                  {log.status && (
                    <span className={`font-semibold ${getStatusColor(log.status)}`}>
                      {log.status}
                    </span>
                  )}
                </div>
                <span className="text-gray-400 text-[10px]">
                  {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                </span>
              </div>

              {/* URL */}
              {log.url && (
                <div className="text-cyan-400 mb-1 break-all">
                  {log.url}
                </div>
              )}

              {/* Message */}
              {log.message && (
                <div className="text-white mb-1">
                  {log.message}
                </div>
              )}

              {/* Headers */}
              {log.headers && Object.keys(log.headers).length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-gray-400 hover:text-white">
                    Headers ({Object.keys(log.headers).length})
                  </summary>
                  <div className="mt-1 pl-3 text-gray-300">
                    {Object.entries(log.headers).map(([key, value]) => (
                      <div key={key} className="break-all">
                        <span className="text-purple-400">{key}:</span>{' '}
                        <span className="text-green-400">
                          {typeof value === 'string' && value.length > 50
                            ? value.substring(0, 50) + '...'
                            : value}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Body */}
              {log.body && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-gray-400 hover:text-white">
                    Body/Response
                  </summary>
                  <pre className="mt-1 pl-3 text-gray-300 overflow-x-auto text-[10px]">
                    {JSON.stringify(log.body, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
