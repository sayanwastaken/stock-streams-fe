
"use client";

import React from "react";
import { PortfolioEntry } from "@/types/portfolio";
import {
  formatCurrency,
  formatPercentage,
  calculatePortfolioMetrics,
} from "@/lib/utils";
import { TrendingUp, TrendingDown, DollarSign, PieChart } from "lucide-react";

interface PortfolioSummaryProps {
  portfolio: PortfolioEntry[];
}

export const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
  portfolio,
}) => {
  const metrics = calculatePortfolioMetrics(portfolio);

  const summaryCards = [
    {
      title: "Total Investment",
      value: formatCurrency(metrics.totalInvestment),
      icon: DollarSign,
      color: "bg-blue-500",
    },
    {
      title: "Current Value",
      value: formatCurrency(metrics.totalCurrentValue),
      icon: PieChart,
      color: "bg-purple-500",
    },
    {
      title: "Total P&L",
      value: formatCurrency(metrics.totalGainLoss),
      subtitle: formatPercentage(metrics.totalGainLossPercentage),
      icon: metrics.totalGainLoss >= 0 ? TrendingUp : TrendingDown,
      color: metrics.totalGainLoss >= 0 ? "bg-green-500" : "bg-red-500",
    },
    {
      title: "Stocks",
      value: `${portfolio.length} Total`,
      subtitle: `${metrics.profitableStocks} Profitable, ${metrics.lossMakingStocks} Loss`,
      icon: PieChart,
      color: "bg-indigo-500",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
      <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">
        Portfolio Summary
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start space-x-3">
              <div className={`rounded-lg p-2 ${card.color} shrink-0`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {card.title}
                </p>
                <p className="mt-1 text-base sm:text-lg font-bold text-gray-900 truncate">
                  {card.value}
                </p>
                {card.subtitle && (
                  <p className="mt-1 text-xs text-gray-600 truncate">
                    {card.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional metrics */}
      <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="space-y-1">
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {portfolio.length}
            </p>
            <p className="text-xs sm:text-sm text-gray-500">Total Holdings</p>
          </div>
          <div className="space-y-1">
            <p className="text-xl sm:text-2xl font-bold text-green-600">
              {metrics.profitableStocks}
            </p>
            <p className="text-xs sm:text-sm text-gray-500">Profitable</p>
          </div>
          <div className="space-y-1">
            <p className="text-xl sm:text-2xl font-bold text-red-600">
              {metrics.lossMakingStocks}
            </p>
            <p className="text-xs sm:text-sm text-gray-500">Loss Making</p>
          </div>
          <div className="space-y-1">
            <p
              className={`text-xl sm:text-2xl font-bold ${
                metrics.totalGainLossPercentage >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {formatPercentage(metrics.totalGainLossPercentage)}
            </p>
            <p className="text-xs sm:text-sm text-gray-500">Overall Return</p>
          </div>
        </div>
      </div>
    </div>
  );
};
