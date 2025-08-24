"use client";

import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { PortfolioEntry } from "@/types/portfolio";
import { formatCurrency, calculateStockValues } from "@/lib/utils";
import styles from "@/styles/sector-chart.module.css";

interface SectorChartProps {
  portfolio: PortfolioEntry[];
}

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
  "#FFC658",
  "#FF7C7C",
  "#8DD1E1",
  "#D084D0",
  "#87D068",
  "#FFA07A",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
];

export const SectorChart: React.FC<SectorChartProps> = ({ portfolio }) => {
  const sectorData = useMemo(() => {
    if (!portfolio || portfolio.length === 0) {
      return [];
    }

    const sectorMap = new Map();

    portfolio.forEach((entry: any) => {
      const stockValues = calculateStockValues(entry);
      const sector = entry.sector || "Other";
      const existing = sectorMap.get(sector) || {
        sector: sector,
        value: 0,
        count: 0,
        investment: 0,
      };

      sectorMap.set(sector, {
        ...existing,
        value: existing.value + stockValues.presentValue,
        count: existing.count + 1,
        investment: existing.investment + stockValues.investment,
      });
    });

    return Array.from(sectorMap.values()).sort((a, b) => b.value - a.value);
  }, [portfolio]);

  const totalValue = sectorData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / totalValue) * 100).toFixed(1);

      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.sector}</p>
          <p className="text-sm text-gray-600">
            Value: {formatCurrency(data.value)}
          </p>
          <p className="text-sm text-gray-600">Stocks: {data.count}</p>
          <p className="text-sm text-gray-600">Share: {percentage}%</p>
        </div>
      );
    }
    return null;
  };

  if (sectorData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
          Sector Breakdown
        </h3>
        <div className="flex items-center justify-center h-48 sm:h-64 text-gray-500">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
        Sector Breakdown
      </h3>

      {/* Chart container - responsive height */}
      <div className="h-48 sm:h-56 md:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={sectorData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius="70%"
              fill="#8884d8"
              dataKey="value"
              label={({ sector, value }) => {
                const percentage = ((Number(value) / totalValue) * 100).toFixed(
                  0
                );
                return Number(percentage) > 8 ? `${percentage}%` : "";
              }}
            >
              {sectorData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Sector list */}
      <div className="mt-4 space-y-2 max-h-40 sm:max-h-48 overflow-y-auto">
        {sectorData.map((item, index) => {
          const percentage = ((Number(item.value) / totalValue) * 100).toFixed(
            1
          );
          return (
            <div
              key={item.sector}
              className="flex items-center justify-between text-xs sm:text-sm"
            >
              <div className="flex items-center space-x-2 min-w-0 flex-1">
                <div
                  className={`${styles.sectorIndicator} ${
                    styles[`sectorIndicator${index % COLORS.length}`]
                  }`}
                  aria-hidden="true"
                />
                <span className="text-gray-700 truncate">{item.sector}</span>
              </div>
              <div className="text-right ml-2 flex-shrink-0">
                <div className="font-medium text-gray-700">
                  {formatCurrency(item.value)}
                </div>
                <div className="text-gray-700">{percentage}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
