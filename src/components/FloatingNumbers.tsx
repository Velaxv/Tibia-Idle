// ============================================================
// FloatingNumbers.tsx — Combat numbers overlay
// ============================================================
import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import '../styles/FloatingNumbers.css';

export interface FloatEvent {
  id?: string;
  value: number;
  kind: 'dmg' | 'dmg2' | 'heal' | 'exp' | 'crit';
}

interface ActiveFloat extends FloatEvent {
  id: string;
  x: number; // % from left
  y: number; // % from top
}

interface Props {
  events: FloatEvent[];
}

const FloatingNumbers: React.FC<Props> = ({ events }) => {
  const [active, setActive] = useState<ActiveFloat[]>([]);

  useEffect(() => {
    if (events.length === 0) return;
    const newFloats: ActiveFloat[] = events.map((ev, i) => ({
      ...ev,
      id: ev.id ?? uuidv4(),
      x: 20 + Math.random() * 60, // 20–80% horizontal spread
      y: 30 + i * 12,             // slight vertical offset per hit
    }));

    setActive(prev => [...prev, ...newFloats]);

    // Clean up after animation
    const timer = setTimeout(() => {
      setActive(prev => prev.filter(f => !newFloats.some(n => n.id === f.id)));
    }, 1200);

    return () => clearTimeout(timer);
  }, [events]);

  return (
    <div className="floating-numbers-wrapper">
      {active.map(f => (
        <div
          key={f.id}
          className={`float-num ${f.kind}`}
          style={{ left: `${f.x}%`, top: `${f.y}%` }}
        >
          {f.kind === 'heal' ? `+${f.value}` : f.kind === 'exp' ? `+${f.value} exp` : `-${f.value}`}
        </div>
      ))}
    </div>
  );
};

export default FloatingNumbers;
