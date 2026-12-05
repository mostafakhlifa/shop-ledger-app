// مشاركة بيانات الدفتر بين كل الشاشات (Context) —
// أي شاشة تستدعي useLedgerStore() وتاخد نفس البيانات والدوال.
import { createContext, useContext } from 'react';
import { useLedger } from './storage';

const LedgerContext = createContext(null);

export function LedgerProvider({ children }) {
  const ledger = useLedger();
  return <LedgerContext.Provider value={ledger}>{children}</LedgerContext.Provider>;
}

export function useLedgerStore() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedgerStore لازم يتستدعى جوه LedgerProvider');
  return ctx;
}
