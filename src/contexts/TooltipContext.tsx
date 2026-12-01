'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

/**
 * On/off switch for tooltips. Each user chooses for themselves; the choice is remembered in this
 * browser (localStorage), separately for every user who signs in on it. Tooltips are on by default.
 */
type TooltipSettings = { enabled: boolean; setEnabled: (value: boolean) => void };

const TooltipContext = createContext<TooltipSettings>({ enabled: true, setEnabled: () => undefined });

const keyFor = (userId?: string | null) => `nishit.tooltips:${userId || 'guest'}`;

function readSetting(key: string): boolean {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? true : stored !== 'off';
  } catch {
    return true;
  }
}

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const key = keyFor(user?.id);
  const [enabled, setEnabledState] = useState(true);

  // Load the saved choice once the user is known (and again if another user signs in).
  useEffect(() => {
    const timer = setTimeout(() => setEnabledState(readSetting(key)), 0);
    return () => clearTimeout(timer);
  }, [key]);

  // Keep other open tabs in step.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => { if (event.key === key) setEnabledState(readSetting(key)); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const setEnabled = useCallback((value: boolean) => {
    setEnabledState(value);
    try { localStorage.setItem(key, value ? 'on' : 'off'); } catch { /* private mode: applies to this visit only */ }
  }, [key]);

  const value = useMemo(() => ({ enabled, setEnabled }), [enabled, setEnabled]);
  return <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>;
}

export function useTooltips() {
  return useContext(TooltipContext);
}
