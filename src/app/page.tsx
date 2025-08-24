"use client";

import React from "react";
import { useRealtimePortfolio } from "@/hooks/use-realtime-portfolio";
import { PortfolioSummary } from "@/components/portfolio-summary";
import { PortfolioTable } from "@/components/portfolio-table";
import { SectorChart } from "@/components/sector-chart";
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
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="bg-red-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Connection Error
          </h2>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshPortfolio}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Connection
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Make sure the backend server is running on port 5090
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Stock Streams - Portfolio Dashboard
              </h1>
              <div className="hidden sm:block">
                <ConnectionStatus />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="sm:hidden">
                <ConnectionStatus />
              </div>
              <button
                onClick={refreshPortfolio}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                onClick={() => setIsAddStockModalOpen(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Stock</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {portfolio.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Stocks in Portfolio
            </h3>
            <p className="text-gray-600 mb-6">
              Get started by adding your first stock to track.
            </p>
            <button
              onClick={() => setIsAddStockModalOpen(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2 mx-auto"
            >
              <Plus className="w-5 h-5" />
              Add Your First Stock
            </button>
          </div>
        ) : (
          <>
            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
              {/* Portfolio Summary */}
              <div className="lg:col-span-2">
                <PortfolioSummary portfolio={portfolio} />
              </div>

              {/* Sector Chart */}
              <div>
                <SectorChart portfolio={portfolio} />
              </div>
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
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
