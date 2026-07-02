// ============================================================
// useToasts — Toast notification queue
// ============================================================

import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export type ToastType = 'level-up' | 'skill-up' | 'achievement' | 'double-hit' | 'prestige' | 'info' | 'sell' | 'warning' | 'mantra';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  createdAt: number;
}

const TOAST_DURATION_MS = 3200;

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType) => {
    const t: Toast = { id: uuidv4(), message, type, createdAt: Date.now() };
    setToasts(prev => [...prev.slice(-4), t]); // max 5 at once

    setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== t.id));
    }, TOAST_DURATION_MS);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(x => x.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}
