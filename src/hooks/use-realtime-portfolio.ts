// hooks/use-realtime-portfolio.ts
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useWebSocket } from "@/contexts/websocket-context";
import { PortfolioEntry, Exchange, Sector } from "@/types/portfolio";
import { PortfolioService } from "@/services/portfolio-service";
import { toast } from "react-toastify";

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

  // Track the last portfolio state for comparison
  const lastPortfolioRef = useRef<PortfolioEntry[]>([]);
  const updateCountRef = useRef(0);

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
      lastPortfolioRef.current = portfolioData;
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

    console.log("🔌 Setting up WebSocket event listeners");

    // Handle real-time price updates
    const handlePriceUpdate = (data: {
      portfolioEntryId: string;
      symbol: string;
      currentPrice: number;
      previousPrice: number;
      timestamp: string;
    }) => {
      console.log("💰 Price update received:", data);
      updateCountRef.current++;

      // Update portfolio entry with new price
      setPortfolio((prev) => {
        const updated = prev.map((entry) =>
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
        );

        // Store updated portfolio for comparison
        lastPortfolioRef.current = updated;
        return updated;
      });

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

      // Show toast notification for significant price changes
      const changePercent = Math.abs(
        ((data.currentPrice - data.previousPrice) / data.previousPrice) * 100
      );
      if (changePercent >= 5) {
        // Show notification for 5%+ changes
        const changeDirection =
          data.currentPrice > data.previousPrice ? "📈" : "📉";
        toast.info(
          `${changeDirection} ${data.symbol}: ${data.previousPrice.toFixed(
            2
          )} → ${data.currentPrice.toFixed(2)} (${changePercent.toFixed(1)}%)`,
          { autoClose: 3000 }
        );
      }
    };

    // Handle portfolio entry additions
    const handleEntryAdded = (data: PortfolioEntry) => {
      console.log("➕ Portfolio entry added:", data);
      updateCountRef.current++;

      setPortfolio((prev) => {
        const updated = [...prev, data];
        lastPortfolioRef.current = updated;
        return updated;
      });

      // Show success notification
      toast.success(
        `📊 ${data.stockName} (${data.stockCode}) added to portfolio`,
        {
          autoClose: 3000,
        }
      );
    };

    // Handle portfolio entry updates
    const handleEntryUpdated = (data: PortfolioEntry) => {
      console.log("✏️ Portfolio entry updated:", data);
      updateCountRef.current++;

      setPortfolio((prev) => {
        const updated = prev.map((entry) =>
          entry.id === data.id ? data : entry
        );
        lastPortfolioRef.current = updated;
        return updated;
      });

      // Show info notification
      toast.info(`✏️ ${data.stockName} (${data.stockCode}) updated`, {
        autoClose: 2000,
      });
    };

    // Handle portfolio entry deletions
    const handleEntryDeleted = (data: { id: string; symbol: string }) => {
      console.log("🗑️ Portfolio entry deleted:", data);
      updateCountRef.current++;

      setPortfolio((prev) => {
        const updated = prev.filter((entry) => entry.id !== data.id);
        lastPortfolioRef.current = updated;
        return updated;
      });

      // Show warning notification
      toast.warning(`🗑️ ${data.symbol} removed from portfolio`, {
        autoClose: 3000,
      });
    };

    // Register event listeners
    socket.on("price-update", handlePriceUpdate);
    socket.on("portfolio-entry-added", handleEntryAdded);
    socket.on("portfolio-entry-updated", handleEntryUpdated);
    socket.on("portfolio-entry-deleted", handleEntryDeleted);

    // Cleanup listeners
    return () => {
      console.log("🧹 Cleaning up WebSocket event listeners");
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

  // Auto-clear old price updates (older than 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setPriceUpdates((prev) => {
        const now = Date.now();
        const newMap = new Map();

        for (const [key, value] of prev.entries()) {
          const updateTime = new Date(value.timestamp).getTime();
          if (now - updateTime < 30000) {
            // Keep updates from last 30 seconds
            newMap.set(key, value);
          }
        }

        return newMap;
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  return {
    portfolio,
    isLoading,
    error,
    refreshPortfolio,
    priceUpdates,
  };
};
