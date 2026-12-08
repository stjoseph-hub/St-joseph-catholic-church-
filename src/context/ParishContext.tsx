import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicParishPayload } from '../types/parish.ts';

interface ParishContextValue {
  data: PublicParishPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
}

const ParishContext = createContext<ParishContextValue | undefined>(undefined);

export function ParishProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicParishPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Keep admin session token strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/parish');
      if (!res.ok) {
        throw new Error('Unable to load parish information at this time.');
      }
      const payload = (await res.json()) as PublicParishPayload;
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load parish data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ParishContext.Provider value={{ data, loading, error, refresh, adminToken, setAdminToken }}>
      {children}
    </ParishContext.Provider>
  );
}

export function useParish() {
  const ctx = useContext(ParishContext);
  if (!ctx) {
    throw new Error('useParish must be used inside ParishProvider');
  }
  return ctx;
}
