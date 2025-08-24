"use client";

import React, { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  flexRender,
  createColumnHelper,
  type ColumnDef,
  type SortingState,
  type GroupingState,
  type ExpandedState,
} from "@tanstack/react-table";
import { PortfolioEntry, Exchange } from "@/types/portfolio";
import {
  formatCurrency,
  formatPercentage,
  calculateStockValues,
} from "@/lib/utils";
import { PortfolioService } from "@/services/portfolio-service";
import {
  ChevronUp,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Trash2,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";

interface PortfolioTableProps {
  portfolio: PortfolioEntry[];
  priceUpdates: Map<
    string,
    { currentPrice: number; timestamp: string; change: number }
  >;
  onRefresh: () => void;
  onDelete?: (id: string, stockName: string) => void;
}

type TableData = {
  id: string;
  stockName: string;
  stockCode: string;
  sector: string;
  exchange: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  investment: number;
  presentValue: number;
  gainLossAmount: number;
  gainLossPercentage: number;
  priceUpdate?: { currentPrice: number; timestamp: string; change: number };
  isRecentUpdate?: boolean;
  isSectorHeader?: boolean;
  sectorName?: string;
  sectorStocks?: TableData[];
};

const columnHelper = createColumnHelper<TableData>();

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  portfolio,
  priceUpdates,
  onRefresh,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [grouping, setGrouping] = useState<GroupingState>(["sector"]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [filterExchange, setFilterExchange] = useState<Exchange | "">("");
  const [refreshingStocks, setRefreshingStocks] = useState<Set<string>>(
    new Set()
  );
  const [isBulkRefreshing, setIsBulkRefreshing] = useState(false);

  // Auto-expand all sectors when grouping is enabled
  React.useEffect(() => {
    if (grouping.length > 0) {
      // Get all unique sectors and expand them
      const sectors = Array.from(
        new Set(portfolio.map((entry) => entry.sector))
      );
      const expandedState: ExpandedState = {};
      sectors.forEach((sector) => {
        (expandedState as any)[`sector-${sector}`] = true;
      });
      setExpanded(expandedState);
    }
  }, [grouping, portfolio]);

  // Refresh individual stock price
  const handleRefreshStock = async (id: string, stockName: string) => {
    try {
      setRefreshingStocks((prev) => new Set(prev).add(id));
      await PortfolioService.updateMarketData(id);
      toast.success(`${stockName} price updated successfully`);
      onRefresh(); // Refresh the portfolio data
    } catch (error: any) {
      console.error("Error updating stock price:", error);
      toast.error(
        `Failed to update ${stockName} price: ${
          error.message || "Unknown error"
        }`
      );
    } finally {
      setRefreshingStocks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // Refresh all market data
  const handleBulkRefresh = async () => {
    try {
      setIsBulkRefreshing(true);
      await PortfolioService.updateAllMarketData();
      toast.success("All market data updated successfully");
      onRefresh(); // Refresh the portfolio data
    } catch (error: any) {
      console.error("Error updating all market data:", error);
      toast.error(
        `Failed to update market data: ${error.message || "Unknown error"}`
      );
    } finally {
      setIsBulkRefreshing(false);
    }
  };

  // Transform portfolio data for the table
  const data = useMemo<TableData[]>(() => {
    return portfolio.map((entry) => {
      const stockValues = calculateStockValues(entry);
      const priceUpdate = priceUpdates.get(entry.id);
      const isRecentUpdate =
        priceUpdate &&
        Date.now() - new Date(priceUpdate.timestamp).getTime() < 10000;

      return {
        id: entry.id,
        stockName: entry.stockName,
        stockCode: entry.stockCode,
        sector: entry.sector,
        exchange: entry.exchange,
        quantity: stockValues.quantity,
        purchasePrice: stockValues.purchasePrice,
        currentPrice: stockValues.currentPrice,
        investment: stockValues.investment,
        presentValue: stockValues.presentValue,
        gainLossAmount: stockValues.gainLossAmount,
        gainLossPercentage: stockValues.gainLossPercentage,
        priceUpdate,
        isRecentUpdate,
      };
    });
  }, [portfolio, priceUpdates]);

  // Define table columns
  const columns = useMemo<ColumnDef<TableData, any>[]>(
    () => [
      columnHelper.accessor("stockName", {
        header: "Sector / Stock Name",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          const sectorStocks = (row.original as any).sectorStocks;

          if (isSectorHeader) {
            // Sector header row
            const sectorName = getValue() as string;
            const isExpanded =
              (expanded as any)[`sector-${sectorName}`] !== false;

            return (
              <div className="flex items-center">
                <button
                  onClick={() => {
                    setExpanded((prev: any) => ({
                      ...prev,
                      [`sector-${sectorName}`]: !isExpanded,
                    }));
                  }}
                  className="mr-2 cursor-pointer"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )}
                </button>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    {sectorName}
                  </div>
                  <div className="text-xs text-gray-600">
                    {sectorStocks?.length || 0} stocks
                  </div>
                </div>
              </div>
            );
          }

          // Individual stock row
          const stockName = getValue();
          const stockCode = row.original.stockCode;
          return (
            <div className="pl-6">
              <div className="text-sm font-medium text-gray-900">
                {stockName}
              </div>
              <div className="text-sm text-gray-500">{stockCode}</div>
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("exchange", {
        header: "Exchange",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) return "-";
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {getValue()}
            </span>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("quantity", {
        header: "Quantity",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) return "-";
          return (
            <div className="text-sm text-gray-900 text-right">{getValue()}</div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("purchasePrice", {
        header: "Avg Price",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) return "-";
          return (
            <div className="text-sm text-gray-900 text-right">
              {formatCurrency(getValue())}
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("currentPrice", {
        header: "Current Price",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) return "-";
          const currentPrice = getValue();
          const priceUpdate = row.original.priceUpdate;
          const isRecentUpdate = row.original.isRecentUpdate;

          return (
            <div className="text-right">
              <div
                className={`text-sm font-medium text-gray-900 ${
                  isRecentUpdate ? "animate-pulse" : ""
                }`}
              >
                {currentPrice > 0 ? formatCurrency(currentPrice) : "-"}
              </div>
              {priceUpdate && (
                <div
                  className={`text-xs ${
                    priceUpdate.change >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {priceUpdate.change >= 0 ? "+" : ""}
                  {formatCurrency(priceUpdate.change)}
                </div>
              )}
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("investment", {
        header: "Investment",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) {
            return (
              <div className="text-sm text-gray-900 text-right font-bold">
                {formatCurrency(getValue())}
              </div>
            );
          }
          return (
            <div className="text-sm text-gray-900 text-right">
              {formatCurrency(getValue())}
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("presentValue", {
        header: "Current Value",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) {
            return (
              <div className="text-sm text-gray-900 text-right font-bold">
                {formatCurrency(getValue())}
              </div>
            );
          }
          return (
            <div className="text-sm text-gray-900 text-right">
              {formatCurrency(getValue())}
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.accessor("gainLossAmount", {
        header: "P&L",
        cell: ({ row, getValue }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          const gainLoss = getValue();
          const gainLossPercentage = row.original.gainLossPercentage;

          return (
            <div className="text-right">
              <div
                className={`text-sm ${
                  isSectorHeader ? "font-bold" : "font-medium"
                } ${gainLoss >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {gainLoss >= 0 ? "+" : ""}
                {formatCurrency(gainLoss)}
              </div>
              <div
                className={`text-xs ${
                  gainLoss >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatPercentage(gainLossPercentage)}
              </div>
            </div>
          );
        },
        enableSorting: true,
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const isSectorHeader = (row.original as any).isSectorHeader;
          if (isSectorHeader) return "-";

          const isRefreshing = refreshingStocks.has(row.original.id);

          return (
            <div className="flex items-center justify-center space-x-2">
              {/* Refresh button */}
              <button
                onClick={() =>
                  handleRefreshStock(row.original.id, row.original.stockName)
                }
                disabled={isRefreshing}
                className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title={`Refresh ${row.original.stockName} price`}
                aria-label={`Refresh ${row.original.stockName} price`}
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>

              {/* Delete button */}
              {onDelete && (
                <button
                  onClick={() =>
                    onDelete(row.original.id, row.original.stockName)
                  }
                  className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-md transition-colors"
                  title={`Delete ${row.original.stockName}`}
                  aria-label={`Delete ${row.original.stockName}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        },
      }),
    ],
    [onDelete]
  );

  // Filter data by exchange
  const filteredData = useMemo(() => {
    if (!filterExchange) return data;
    return data.filter((item) => item.exchange === filterExchange);
  }, [data, filterExchange]);

  // Manually group data by sector when grouping is enabled
  const processedData = useMemo(() => {
    if (grouping.length === 0) {
      // No grouping - return flat list
      return filteredData;
    }

    // Group by sector
    const sectorGroups = filteredData.reduce((acc, item) => {
      const sector = item.sector;
      if (!acc[sector]) {
        acc[sector] = [];
      }
      acc[sector].push(item);
      return acc;
    }, {} as Record<string, TableData[]>);

    // Create rows with sector headers and stocks
    const processedRows: (TableData & {
      isSectorHeader?: boolean;
      sectorName?: string;
      sectorStocks?: TableData[];
    })[] = [];

    Object.entries(sectorGroups).forEach(([sector, stocks]) => {
      // Add sector header row
      const totalInvestment = stocks.reduce(
        (sum, stock) => sum + stock.investment,
        0
      );
      const totalPresentValue = stocks.reduce(
        (sum, stock) => sum + stock.presentValue,
        0
      );
      const totalGainLoss = totalPresentValue - totalInvestment;

      processedRows.push({
        id: `sector-${sector}`,
        stockName: sector,
        stockCode: "",
        sector: sector,
        exchange: "",
        quantity: 0,
        purchasePrice: 0,
        currentPrice: 0,
        investment: totalInvestment,
        presentValue: totalPresentValue,
        gainLossAmount: totalGainLoss,
        gainLossPercentage:
          totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0,
        isSectorHeader: true,
        sectorName: sector,
        sectorStocks: stocks,
      }); // Create a row with the sector header and the stocks in the sector

      // Add stock rows if sector is expanded
      const isExpanded = (expanded as any)[`sector-${sector}`] !== false; // Default to expanded
      if (isExpanded) {
        stocks.forEach((stock) => {
          processedRows.push({
            ...stock,
            id: `${stock.id}`,
            isSectorHeader: false,
          }); // Create a row with the stock
        });
      }
    });

    return processedRows;
  }, [filteredData, grouping, expanded]);

  const table = useReactTable({
    data: processedData,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
  });

  const totalStocks = portfolio.length;

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 border-b">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Portfolio Holdings ({totalStocks})
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <select
              value={filterExchange}
              onChange={(e) => setFilterExchange(e.target.value as Exchange)}
              className="px-3 py-2 border border-gray-300 text-gray-700 rounded-md text-sm w-full sm:w-auto focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              aria-label="Filter by exchange"
            >
              <option value="" className="text-gray-700">
                All Exchanges
              </option>
              {Object.values(Exchange).map((exchange) => (
                <option key={exchange} value={exchange}>
                  {exchange}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                if (grouping.length > 0) {
                  setGrouping([]);
                  setExpanded({});
                } else {
                  setGrouping(["sector"]);
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 flex items-center justify-center space-x-2 w-full sm:w-auto focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              <span>{grouping.length > 0 ? "Ungroup" : "Group by Sector"}</span>
            </button>

            {grouping.length > 0 && (
              <button
                onClick={() => {
                  const sectors = Array.from(
                    new Set(portfolio.map((entry) => entry.sector))
                  );
                  const expandedState: ExpandedState = {};
                  sectors.forEach((sector) => {
                    (expandedState as any)[`sector-${sector}`] = true;
                  });
                  setExpanded(expandedState);
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700 flex items-center justify-center space-x-2 w-full sm:w-auto focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
              >
                <span>Expand All</span>
              </button>
            )}

            <button
              onClick={onRefresh}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 flex items-center justify-center space-x-2 w-full sm:w-auto focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleBulkRefresh}
              disabled={isBulkRefreshing}
              className="px-4 py-2 bg-orange-600 text-white rounded-md text-sm hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 w-full sm:w-auto focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              <Download
                className={`w-4 h-4 ${isBulkRefreshing ? "animate-spin" : ""}`}
              />
              <span>
                {isBulkRefreshing ? "Updating..." : "Update All Prices"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sector / Stock Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Exchange
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Avg Price
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Current Price
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Investment
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Current Value
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                P&L
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {table.getRowModel().rows.map((row) => {
              const isSectorHeader = (row.original as any).isSectorHeader;
              const isRecentUpdate = row.original?.isRecentUpdate;

              return (
                <tr
                  key={row.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    isRecentUpdate && !isSectorHeader
                      ? "bg-yellow-50 border-l-4 border-yellow-400"
                      : ""
                  } ${
                    isSectorHeader
                      ? "bg-gray-100 hover:bg-gray-200 cursor-pointer border-t-2 border-gray-300"
                      : ""
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>

        {table.getRowModel().rows.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No portfolio entries found</p>
            <p className="text-sm text-gray-400 mt-2">
              Try adjusting your filters or add some stocks to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
