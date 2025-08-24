"use client";

import React, { useMemo, useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { PortfolioEntry, ExchangeBreakdown } from "@/types/portfolio";
import { formatCurrency, calculateStockValues } from "@/lib/utils";
import { PortfolioService } from "@/services/portfolio-service";
import { RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

interface ExchangeChartProps {
  portfolio: PortfolioEntry[];
}

const COLORS = [
  "#3B82F6", // Blue for NSE
  "#EF4444", // Red for BSE
  "#10B981", // Green for other exchanges
  "#F59E0B", // Yellow
  "#8B5CF6", // Purple
];

export const ExchangeChart: React.FC<ExchangeChartProps> = ({ portfolio }) => {
  const [apiExchangeData, setApiExchangeData] = useState<ExchangeBreakdown[]>(
    []
  );
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [useApiData, setUseApiData] = useState(true);

  // Fetch exchange breakdown from API
  useEffect(() => {
    const fetchExchangeBreakdown = async () => {
      if (!useApiData) return;

      try {
        setIsLoadingApi(true);
        const response = await PortfolioService.getExchangeBreakdown();
        console.log("Exchange breakdown API response:", response);
        const data = response.data || response;
        console.log("Exchange breakdown data:", data);
        if (Array.isArray(data) && data.length > 0) {
          setApiExchangeData(data);
        } else {
          console.log(
            "No exchange data from API, falling back to manual calculation"
          );
          setUseApiData(false);
        }
      } catch (error) {
        console.warn(
          "Failed to fetch exchange breakdown from API, using manual calculation:",
          error
        );
        setUseApiData(false);
      } finally {
        setIsLoadingApi(false);
      }
    };

    fetchExchangeBreakdown();
  }, [useApiData]);

  // Manual calculation fallback
  const manualExchangeData = useMemo(() => {
    if (!portfolio || portfolio.length === 0) {
      return [];
    }

    const exchangeMap = new Map();

    portfolio.forEach((entry: any) => {
      const stockValues = calculateStockValues(entry);
      const exchange = entry.exchange || "Other";
      const existing = exchangeMap.get(exchange) || {
        exchange: exchange,
        value: 0,
        count: 0,
        investment: 0,
        gainLoss: 0,
      };

      exchangeMap.set(exchange, {
        ...existing,
        value: existing.value + stockValues.presentValue,
        count: existing.count + 1,
        investment: existing.investment + stockValues.investment,
        gainLoss: existing.gainLoss + stockValues.gainLossAmount,
      });
    });

    return Array.from(exchangeMap.values()).sort((a, b) => b.value - a.value);
  }, [portfolio]);

  // Use API data if available, otherwise fall back to manual calculation
  const exchangeData =
    useApiData && apiExchangeData.length > 0
      ? apiExchangeData
      : manualExchangeData;

  // Map API data to expected format if using API
  const processedExchangeData = useMemo(() => {
    if (useApiData && apiExchangeData.length > 0) {
      return apiExchangeData.map((item) => ({
        exchange: item.exchange,
        value: item.totalPresentValue || 0,
        count: item.stockCount || 0,
        investment: item.totalInvestment || 0,
        gainLoss: item.totalGainLoss || 0,
      }));
    }
    return manualExchangeData;
  }, [useApiData, apiExchangeData, manualExchangeData]);

  const totalValue = processedExchangeData.reduce(
    (sum, item) => sum + (item.value || 0),
    0
  );
  const totalInvestment = processedExchangeData.reduce(
    (sum, item) => sum + (item.investment || 0),
    0
  );
  const totalGainLoss = processedExchangeData.reduce(
    (sum, item) => sum + (item.gainLoss || 0),
    0
  );

  const handleRefresh = () => {
    setUseApiData(true);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / totalValue) * 100).toFixed(1);
      const gainLossPercentage =
        data.investment > 0
          ? ((data.gainLoss / data.investment) * 100).toFixed(1)
          : "0.0";

      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.exchange}</p>
          <p className="text-sm text-gray-600">
            Value: {formatCurrency(data.value)}
          </p>
          <p className="text-sm text-gray-600">Stocks: {data.count}</p>
          <p className="text-sm text-gray-600">Share: {percentage}%</p>
          <p className="text-sm text-gray-600">
            P&L: {formatCurrency(data.gainLoss)} ({gainLossPercentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  if (processedExchangeData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            Exchange Breakdown
          </h3>
          <button
            onClick={handleRefresh}
            disabled={isLoadingApi}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            title="Refresh exchange data"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingApi ? "animate-spin" : ""}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-center h-48 sm:h-64 text-gray-500">
          {isLoadingApi ? "Loading..." : "No data available"}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900">
          Exchange Breakdown
          {useApiData && (
            <span className="ml-2 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
              API
            </span>
          )}
        </h3>
        <button
          onClick={handleRefresh}
          disabled={isLoadingApi}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          title="Refresh exchange data"
        >
          <RefreshCw
            className={`w-4 h-4 ${isLoadingApi ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-blue-50 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Total Value</div>
          <div className="text-sm font-semibold text-blue-800">
            {formatCurrency(totalValue)}
          </div>
        </div>
        <div className="text-center p-2 bg-green-50 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Investment</div>
          <div className="text-sm font-semibold text-green-800">
            {formatCurrency(totalInvestment)}
          </div>
        </div>
        <div
          className={`text-center p-2 rounded-lg ${
            totalGainLoss >= 0 ? "bg-green-50" : "bg-red-50"
          }`}
        >
          <div
            className={`text-xs font-medium ${
              totalGainLoss >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            P&L
          </div>
          <div
            className={`text-sm font-semibold ${
              totalGainLoss >= 0 ? "text-green-800" : "text-red-800"
            }`}
          >
            {formatCurrency(totalGainLoss)}
          </div>
        </div>
      </div>

      {/* Chart container */}
      <div className="h-48 sm:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={processedExchangeData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius="70%"
              fill="#8884d8"
              dataKey="value"
              label={({ exchange, value }) => {
                const percentage = ((Number(value) / totalValue) * 100).toFixed(
                  0
                );
                return Number(percentage) > 8 ? `${percentage}%` : "";
              }}
            >
              {processedExchangeData.map((entry, index) => {
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                );
              })}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Exchange list */}
      <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
        {processedExchangeData.map((item, index) => {
          const percentage = ((Number(item.value) / totalValue) * 100).toFixed(
            1
          );
          const gainLossPercentage =
            item.investment > 0
              ? ((item.gainLoss / item.investment) * 100).toFixed(1)
              : "0.0";

          return (
            <div
              key={item.exchange}
              className="flex items-center justify-between text-xs sm:text-sm p-2 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-2 min-w-0 flex-1">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  aria-hidden="true"
                />
                <span className="text-gray-700 truncate font-medium">
                  {item.exchange}
                </span>
              </div>
              <div className="text-right ml-2 flex-shrink-0">
                <div className="font-medium text-gray-700">
                  {formatCurrency(item.value)}
                </div>
                <div className="text-gray-500 text-xs">
                  {percentage}% • {item.count} stocks
                </div>
                <div
                  className={`text-xs font-medium ${
                    item.gainLoss >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {item.gainLoss >= 0 ? (
                    <TrendingUp className="w-3 h-3 inline mr-1" />
                  ) : (
                    <TrendingDown className="w-3 h-3 inline mr-1" />
                  )}
                  {gainLossPercentage}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
