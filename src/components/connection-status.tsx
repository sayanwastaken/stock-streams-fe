"use client";

import React, { useEffect, useState } from "react";
import { useWebSocket } from "@/contexts/websocket-context";
import { PortfolioService } from "@/services/portfolio-service";
import { RefreshCw, Users, Server } from "lucide-react";

interface WebSocketStatus {
  connected: boolean;
  clients: number;
}

export const ConnectionStatus: React.FC = () => {
  const { isConnected, connectionError, reconnectAttempts } = useWebSocket();
  const [serverStatus, setServerStatus] = useState<WebSocketStatus | null>(
    null
  );
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  // Fetch WebSocket server status
  const fetchServerStatus = async () => {
    try {
      setIsLoadingStatus(true);
      const response = await PortfolioService.getWebSocketStatus();
      const data = response.data || response;
      setServerStatus(data);
    } catch (error) {
      console.warn("Failed to fetch WebSocket server status:", error);
      setServerStatus(null);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    // Fetch status on mount and when connection state changes
    fetchServerStatus();

    // Refresh status every 30 seconds
    const interval = setInterval(fetchServerStatus, 30000);
    return () => clearInterval(interval);
  }, [isConnected]);

  const getStatusColor = () => {
    if (isConnected) return "text-green-600";
    if (connectionError) return "text-red-600";
    return "text-gray-600";
  };

  const getStatusDot = () => {
    if (isConnected) return "bg-green-500";
    if (connectionError) return "bg-red-500";
    return "bg-gray-500";
  };

  const getStatusText = () => {
    if (isConnected) return "Live";
    if (connectionError)
      return `Disconnected${
        reconnectAttempts > 0 ? ` (Attempt ${reconnectAttempts})` : ""
      }`;
    return "Disconnected";
  };

  return (
    <div className="flex items-center space-x-3">
      {/* Client Connection Status */}
      <div className={`flex items-center space-x-2 ${getStatusColor()}`}>
        <div
          className={`w-2 h-2 ${getStatusDot()} rounded-full ${
            isConnected ? "animate-pulse" : ""
          }`}
        ></div>
        <span className="text-sm font-medium">{getStatusText()}</span>
      </div>

      {/* Server Status */}
      {serverStatus && (
        <div className="flex items-center space-x-4 text-xs text-gray-600">
          <div className="flex items-center space-x-1">
            <Server className="w-3 h-3" />
            <span
              className={
                serverStatus.connected ? "text-green-600" : "text-red-600"
              }
            >
              {serverStatus.connected ? "Online" : "Offline"}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-3 h-3" />
            <span>{serverStatus.clients} clients</span>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <button
        onClick={fetchServerStatus}
        disabled={isLoadingStatus}
        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        title="Refresh server status"
      >
        <RefreshCw
          className={`w-3 h-3 ${isLoadingStatus ? "animate-spin" : ""}`}
        />
      </button>
    </div>
  );
};
