
"use client";

import React from "react";
import { useWebSocket } from "@/contexts/websocket-context";

export const ConnectionStatus: React.FC = () => {
  const { isConnected, connectionError, reconnectAttempts } = useWebSocket();

  if (isConnected) {
    return (
      <div className="flex items-center space-x-2 text-green-600">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">Live</span>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="flex items-center space-x-2 text-red-600">
        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        <span className="text-sm font-medium">
          Disconnected{" "}
          {reconnectAttempts > 0 && `(Attempt ${reconnectAttempts})`}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 text-yellow-600">
      <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
      <span className="text-sm font-medium">Connecting...</span>
    </div>
  );
};
