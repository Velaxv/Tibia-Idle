// ============================================================
// ToastContainer.tsx
// ============================================================
import React from 'react';
import type { Toast } from '../hooks/useToasts';
import '../styles/ToastContainer.css';

const TOAST_ICONS: Record<Toast['type'], string> = {
  'level-up':    '🎉',
  'skill-up':    '🔔',
  'achievement': '🏆',
  'double-hit':  '⚡',
  'prestige':    '♾️',
  'info':        'ℹ️',
  'sell':        '💰',
  'warning':     '⚠️',
  'mantra':      '🔮',
};

interface Props {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const ToastContainer: React.FC<Props> = ({ toasts, onRemove }) => {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`toast ${t.type}`}
          onClick={() => onRemove(t.id)}
          role="alert"
        >
          <span className="toast-icon">{TOAST_ICONS[t.type]}</span>
          <span className="toast-text">{t.message}</span>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
