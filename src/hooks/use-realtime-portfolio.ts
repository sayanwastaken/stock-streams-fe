// hooks/use-realtime-portfolio.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import { useWebSocket } from "@/contexts/websocket-context";
import { PortfolioEntry, Exchange, Sector } from "@/types/portfolio";
import { PortfolioService } from "@/services/portfolio-service";

interface UseRealtimePortfolioReturn {
  portfolio: PortfolioEntry[];
  isLoading: boolean;
  error: string | null;
  refreshPortfolio: () => Promise<void>;
  priceUpdates: Map<
    string,
    { currentPrice: number; timestamp: string; change: number }
  >;
}

export const useRealtimePortfolio = (): UseRealtimePortfolioReturn => {
  const { socket, isConnected } = useWebSocket();
  const [portfolio, setPortfolio] = useState<PortfolioEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [priceUpdates, setPriceUpdates] = useState(new Map());

  // Load initial portfolio data
  const loadPortfolio = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log("Loading portfolio data...");
      const response = await PortfolioService.getPortfolio();
      console.log("Portfolio API raw response:", response);
      console.log("Portfolio data type:", typeof response);
      console.log("Portfolio data:", response.data || response);

      // Handle both direct array and wrapped response
      const portfolioData = Array.isArray(response)
        ? response
        : response.data || response;
      console.log("Processed portfolio data:", portfolioData);
      setPortfolio(portfolioData);
    } catch (err: any) {
      console.error("Error loading portfolio:", err);
      setError(err.message || "Failed to load portfolio");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh portfolio data
  const refreshPortfolio = useCallback(async () => {
    await loadPortfolio();
  }, [loadPortfolio]);

  // Setup WebSocket event listeners
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Handle real-time price updates
    const handlePriceUpdate = (data: {
      portfolioEntryId: string;
      symbol: string;
      currentPrice: number;
      previousPrice: number;
      timestamp: string;
    }) => {
      console.log("💰 Price update received:", data);

      // Update portfolio entry with new price
      setPortfolio((prev) =>
        prev.map((entry) =>
          entry.id === data.portfolioEntryId
            ? {
                ...entry,
                currentPrice: data.currentPrice,
                priceUpdatedAt: data.timestamp,
                // Recalculate derived values
                presentValue: entry.quantity * data.currentPrice,
                gainLossAmount:
                  entry.quantity * data.currentPrice - entry.investmentAmount,
                gainLossPercentage:
                  entry.investmentAmount > 0
                    ? ((entry.quantity * data.currentPrice -
                        entry.investmentAmount) /
                        entry.investmentAmount) *
                      100
                    : 0,
              }
            : entry
        )
      );

      // Track price changes for animations/notifications
      setPriceUpdates((prev) => {
        const newMap = new Map(prev);
        newMap.set(data.portfolioEntryId, {
          currentPrice: data.currentPrice,
          timestamp: data.timestamp,
          change: data.currentPrice - data.previousPrice,
        });
        return newMap;
      });
    };

    // Handle portfolio entry additions
    const handleEntryAdded = (data: PortfolioEntry) => {
      console.log("➕ Portfolio entry added:", data);
      setPortfolio((prev) => [...prev, data]);
    };

    // Handle portfolio entry updates
    const handleEntryUpdated = (data: PortfolioEntry) => {
      console.log("✏️ Portfolio entry updated:", data);
      setPortfolio((prev) =>
        prev.map((entry) => (entry.id === data.id ? data : entry))
      );
    };

    // Handle portfolio entry deletions
    const handleEntryDeleted = (data: { id: string; symbol: string }) => {
      console.log("🗑️ Portfolio entry deleted:", data);
      setPortfolio((prev) => prev.filter((entry) => entry.id !== data.id));
    };

    // Register event listeners
    socket.on("price-update", handlePriceUpdate);
    socket.on("portfolio-entry-added", handleEntryAdded);
    socket.on("portfolio-entry-updated", handleEntryUpdated);
    socket.on("portfolio-entry-deleted", handleEntryDeleted);

    // Cleanup listeners
    return () => {
      socket.off("price-update", handlePriceUpdate);
      socket.off("portfolio-entry-added", handleEntryAdded);
      socket.off("portfolio-entry-updated", handleEntryUpdated);
      socket.off("portfolio-entry-deleted", handleEntryDeleted);
    };
  }, [socket, isConnected]);

  // Load initial data
  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return {
    portfolio,
    isLoading,
    error,
    refreshPortfolio,
    priceUpdates,
  };
};
