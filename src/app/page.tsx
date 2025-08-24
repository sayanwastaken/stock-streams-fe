"use client";

import React from "react";
import { useRealtimePortfolio } from "@/hooks/use-realtime-portfolio";
import { PortfolioSummary } from "@/components/portfolio-summary";
import { PortfolioTable } from "@/components/portfolio-table";
import { SectorChart } from "@/components/sector-chart";
import { ExchangeChart } from "@/components/exchange-chart";
import { ConnectionStatus } from "@/components/connection-status";
import { AddStockModal } from "@/components/add-stock-modal";
import { PortfolioService } from "@/services/portfolio-service";
import { toast } from "react-toastify";
import { RefreshCw, Plus } from "lucide-react";

export default function Dashboard() {
  const { portfolio, isLoading, error, refreshPortfolio, priceUpdates } =
    useRealtimePortfolio();
  const [isAddStockModalOpen, setIsAddStockModalOpen] = React.useState(false);

  const handleDeleteStock = async (id: string, stockName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${stockName} from your portfolio?`
      )
    ) {
      try {
        await PortfolioService.deletePortfolioEntry(id);
        refreshPortfolio();
        toast.success(`${stockName} has been removed from your portfolio.`);
      } catch (error: any) {
        console.error("Error deleting stock:", error);
        toast.error(
          error.message || "Failed to delete stock. Please try again."
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Failed to Load Portfolio
          </h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshPortfolio}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Stock Streams
              </h1>
              <p className="text-gray-600">
                Real-time stock portfolio dashboard for tracking and live price
                updates. updates.
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsAddStockModalOpen(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Stock</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {portfolio.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Your Portfolio is Empty
            </h2>
            <p className="text-gray-600 mb-6">
              Start building your portfolio by adding your first stock.
            </p>
            <button
              onClick={() => setIsAddStockModalOpen(true)}
              className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 text-lg"
            >
              Add Your First Stock
            </button>
          </div>
        ) : (
          <>
            {/* Dashboard Grid */}
            <div className="flex flex-col gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
              {/* Portfolio Summary */}
              <div className="xl:col-span-2">
                <PortfolioSummary portfolio={portfolio} />
              </div>

              {/* Portfolio Table */}
              <div>
                <PortfolioTable
                  portfolio={portfolio}
                  priceUpdates={priceUpdates}
                  onRefresh={refreshPortfolio}
                  onDelete={handleDeleteStock}
                />
              </div>

              {/* Charts Section */}
              <div className="xl:col-span-2 space-y-4 sm:gap-6">
                <SectorChart portfolio={portfolio} />
                <ExchangeChart portfolio={portfolio} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">
              ©2025 Stock Streams. Built with ❤️ in Next.js/NestJS & TypeScript.
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Total Stocks: {portfolio.length}</span>
              <span>•</span>
              <ConnectionStatus />
            </div>
          </div>
        </div>
      </footer>

      {/* Add Stock Modal */}
      <AddStockModal
        isOpen={isAddStockModalOpen}
        onClose={() => setIsAddStockModalOpen(false)}
        onSuccess={(stockName) => {
          refreshPortfolio();
          toast.success(`${stockName} has been added to your portfolio.`);
        }}
      />
    </div>
  );
}
