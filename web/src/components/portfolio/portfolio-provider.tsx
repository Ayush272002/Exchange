"use client";

import { createContext, type ReactNode, use, useMemo, useState } from "react";
import { loadPortfolio } from "@/lib/trading/api";
import type { Portfolio } from "@/lib/trading/schemas";

type PortfolioContextValue = Portfolio & { refresh: () => Promise<void> };

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

type PortfolioProviderProps = { initial: Portfolio; children: ReactNode };

/** Your money and orders. The server sends them first; refresh asks again. */
export function PortfolioProvider({
  initial,
  children,
}: PortfolioProviderProps) {
  const [portfolio, setPortfolio] = useState(initial);
  const value = useMemo(
    () => ({
      ...portfolio,
      refresh: async () => setPortfolio(await loadPortfolio()),
    }),
    [portfolio],
  );
  return <PortfolioContext value={value}>{children}</PortfolioContext>;
}

export function usePortfolio(): PortfolioContextValue {
  const value = use(PortfolioContext);
  if (!value)
    throw new Error("usePortfolio needs a PortfolioProvider above it");
  return value;
}
