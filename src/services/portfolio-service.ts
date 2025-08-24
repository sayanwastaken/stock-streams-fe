// services/portfolio-service.ts
import apiClient from "@/lib/api-client";
import {
  PortfolioEntry,
  PortfolioSummary,
  SectorBreakdown,
  ExchangeBreakdown,
  CreatePortfolioEntryDto,
  UpdatePortfolioEntryDto,
  PortfolioQueryParams,
  ApiResponse,
} from "@/types/portfolio";

export class PortfolioService {
  // Get all portfolio entries with filtering
  static async getPortfolio(
    params?: PortfolioQueryParams
  ): Promise<ApiResponse<PortfolioEntry[]>> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = queryParams.toString()
      ? `/portfolio?${queryParams}`
      : "/portfolio";
    return apiClient.get(url);
  }

  // Get single portfolio entry
  static async getPortfolioEntry(
    id: string
  ): Promise<ApiResponse<PortfolioEntry>> {
    return apiClient.get(`/portfolio/${id}`);
  }

  // Create new portfolio entry
  static async createPortfolioEntry(
    data: CreatePortfolioEntryDto
  ): Promise<ApiResponse<PortfolioEntry>> {
    return apiClient.post("/portfolio", data);
  }

  // Update portfolio entry
  static async updatePortfolioEntry(
    id: string,
    data: UpdatePortfolioEntryDto
  ): Promise<ApiResponse<PortfolioEntry>> {
    return apiClient.patch(`/portfolio/${id}`, data);
  }

  // Delete portfolio entry
  static async deletePortfolioEntry(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/portfolio/${id}`);
  }

  // Get portfolio summary
  static async getPortfolioSummary(): Promise<ApiResponse<PortfolioSummary>> {
    return apiClient.get("/portfolio/summary");
  }

  // Get sector breakdown
  static async getSectorBreakdown(): Promise<ApiResponse<SectorBreakdown[]>> {
    return apiClient.get("/portfolio/by-sector");
  }

  // Get exchange breakdown
  static async getExchangeBreakdown(): Promise<
    ApiResponse<ExchangeBreakdown[]>
  > {
    return apiClient.get("/portfolio/by-exchange");
  }

  // Update all market data
  static async updateAllMarketData(): Promise<
    ApiResponse<{ message: string }>
  > {
    return apiClient.post("/portfolio/update-all-prices");
  }

  // Update market data for specific entry
  static async updateMarketData(
    id: string
  ): Promise<ApiResponse<PortfolioEntry>> {
    return apiClient.post(`/portfolio/${id}/update-market-data`);
  }

  // Get WebSocket status
  static async getWebSocketStatus(): Promise<
    ApiResponse<{ connected: boolean; clients: number }>
  > {
    return apiClient.get("/portfolio/websocket-status");
  }
}
