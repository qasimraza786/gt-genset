import { createContext, useContext, useState, type ReactNode } from 'react';

interface CurrencySettings {
  currencyName: string;
  currencyCode: string;
  currencySymbol: string;
  fuelPrice: number;
  setCurrencyName: (v: string) => void;
  setCurrencyCode: (v: string) => void;
  setCurrencySymbol: (v: string) => void;
  setFuelPrice: (v: number) => void;
  formatCurrency: (amount: number) => string;
  formatCurrencyCompact: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencySettings | null>(null);

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
};

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currencyName, setCurrencyName] = useState('Pakistani Rupee');
  const [currencyCode, setCurrencyCode] = useState('PKR');
  const [currencySymbol, setCurrencySymbol] = useState('Rs');
  const [fuelPrice, setFuelPrice] = useState(290);

  const formatCurrency = (amount: number) =>
    `${currencySymbol} ${amount.toLocaleString()}`;

  const formatCurrencyCompact = (amount: number) => {
    if (amount >= 1_000_000) return `${currencySymbol} ${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `${currencySymbol} ${(amount / 1_000).toFixed(0)}K`;
    return `${currencySymbol} ${amount.toLocaleString()}`;
  };

  return (
    <CurrencyContext.Provider value={{
      currencyName, currencyCode, currencySymbol, fuelPrice,
      setCurrencyName, setCurrencyCode, setCurrencySymbol, setFuelPrice,
      formatCurrency, formatCurrencyCompact,
    }}>
      {children}
    </CurrencyContext.Provider>
  );
};
