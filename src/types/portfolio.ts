// types/portfolio.ts
export enum Exchange {
  NSE = "NSE",
  BSE = "BSE",
}

export enum Sector {
  FINANCIAL_SERVICES = "Financial Services",
  INFORMATION_TECHNOLOGY = "Information Technology",
  CONSUMER_GOODS = "Consumer Goods",
  HEALTHCARE = "Healthcare",
  ENERGY = "Energy",
  AUTOMOBILES = "Automobiles",
  TELECOMMUNICATIONS = "Telecommunications",
  BANKING = "Banking",
  METALS = "Metals",
  CHEMICALS = "Chemicals",
  TEXTILES = "Textiles",
  CEMENT = "Cement",
  POWER = "Power",
  REAL_ESTATE = "Real Estate",
  MEDIA = "Media",
  FMCG = "FMCG",
  INFRASTRUCTURE = "Infrastructure",
  OIL_AND_GAS = "Oil and Gas",
  PHARMACEUTICALS = "Pharmaceuticals",
  AGRICULTURE = "Agriculture",
  OTHER = "Other",
}

export interface PortfolioEntry {
  id: string;
  stockName: string;
  exchange: Exchange;
  stockCode: string;
  yahooSymbol: string;
  sector: Sector;
  quantity: number;
  purchasePrice: number;
  investmentAmount: number;
  currentPrice?: number;
  priceUpdatedAt?: string;
  presentValue?: number;
  gainLossAmount?: number;
  gainLossPercentage?: number;
  peRatio?: number;
  eps?: number;
  fundamentalsUpdatedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioSummary {
  totalStocks: number;
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercentage: number;
  profitableStocks: number;
  lossMakingStocks: number;
}

export interface SectorBreakdown {
  sector: string;
  stockCount: number;
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercentage: number;
  portfolioPercentage: number;
  avgPeRatio?: number;
}

export interface ExchangeBreakdown {
  exchange: string;
  stockCount: number;
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercentage: number;
  portfolioPercentage: number;
}

// API Response wrapper
export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  timestamp: string;
  path: string;
}

// Form DTOs
export interface CreatePortfolioEntryDto {
  stockName: string;
  exchange: Exchange;
  stockCode: string;
  sector?: Sector;
  quantity: number;
  purchasePrice: number;
  notes?: string;
}

export interface UpdatePortfolioEntryDto
  extends Partial<CreatePortfolioEntryDto> {}

export interface PortfolioQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  exchange?: Exchange;
  sector?: Sector;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  profitableOnly?: boolean;
  lossOnly?: boolean;
  stalePriceHours?: number;
}
