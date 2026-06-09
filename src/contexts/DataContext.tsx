import React, { createContext, useContext } from 'react';
import { useEngineData } from '@/hooks/useEngineData';

type DataCtx = ReturnType<typeof useEngineData>;
const Ctx = createContext<DataCtx | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const data = useEngineData();
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}

export function useData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
