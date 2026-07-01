import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const CombatLog: React.FC = () => {
  const logs = useGameStore((state) => state.logs);
  const containerRef = useRef<HTMLDivElement>(null);

  // Forca o scroll para o fim quando novas mensagens chegam
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="combat-log-panel">
      <div className="combat-log-header">
        <span className="combat-log-title">Console de Combate</span>
      </div>
      <div className="combat-log-messages" ref={containerRef}>
        {logs.map((log, idx) => (
          <div key={idx} className={`combat-log-entry color-${log.color}`}>
            {log.text}
          </div>
        ))}
        {logs.length === 0 && (
          <div className="combat-log-empty">
            Aguardando o início do combate...
          </div>
        )}
      </div>
    </div>
  );
};
