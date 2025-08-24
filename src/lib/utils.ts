// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { PortfolioEntry } from "@/types/portfolio";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  if (typeof amount !== "number" || isNaN(amount)) {
    return "₹0.00";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercentage(percentage: number): string {
  if (typeof percentage !== "number" || isNaN(percentage)) {
    return "0.00%";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(percentage / 100);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

// Helper function to calculate derived values from API response
export function calculateStockValues(entry: any) {
  const quantity = parseFloat(entry.quantity || 0);
  const purchasePrice = parseFloat(entry.purchasePrice || 0);
  const currentPrice = parseFloat(entry.currentPrice || 0);
  const investment = parseFloat(entry.investmentAmount || 0);

  // Calculate present value if not provided
  const presentValue = entry.presentValue
    ? parseFloat(entry.presentValue)
    : currentPrice > 0
    ? quantity * currentPrice
    : investment;

  // Calculate gain/loss if not provided
  const gainLossAmount = entry.gainLossAmount
    ? parseFloat(entry.gainLossAmount)
    : presentValue - investment;

  const gainLossPercentage = entry.gainLossPercentage
    ? parseFloat(entry.gainLossPercentage)
    : investment > 0
    ? (gainLossAmount / investment) * 100
    : 0;

  return {
    quantity,
    purchasePrice,
    currentPrice,
    investment,
    presentValue,
    gainLossAmount,
    gainLossPercentage,
  };
}

export function calculatePortfolioMetrics(portfolio: PortfolioEntry[]) {
  // Handle empty portfolio
  if (!portfolio || portfolio.length === 0) {
    return {
      totalInvestment: 0,
      totalCurrentValue: 0,
      totalGainLoss: 0,
      totalGainLossPercentage: 0,
      profitableStocks: 0,
      lossMakingStocks: 0,
    };
  }

  let totalInvestment = 0;
  let totalCurrentValue = 0;
  let profitableStocks = 0;
  let lossMakingStocks = 0;

  portfolio.forEach((entry: any) => {
    const stockValues = calculateStockValues(entry);

    totalInvestment += stockValues.investment;
    totalCurrentValue += stockValues.presentValue;

    // Count profitable/loss making stocks
    if (stockValues.gainLossAmount > 0) profitableStocks++;
    else if (stockValues.gainLossAmount < 0) lossMakingStocks++;
  });

  const totalGainLoss = totalCurrentValue - totalInvestment;
  const totalGainLossPercentage =
    totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0;

  const metrics = {
    totalInvestment,
    totalCurrentValue,
    totalGainLoss,
    totalGainLossPercentage,
    profitableStocks,
    lossMakingStocks,
  };

  return metrics;
}
