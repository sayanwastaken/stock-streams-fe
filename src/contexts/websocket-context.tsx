// contexts/websocket-context.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { io, Socket } from "socket.io-client";
import { PortfolioEntry } from "@/types/portfolio";

interface WebSocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;
  reconnectAttempts: number;
}

interface WebSocketEvents {
  // Price update events
  "price-update": (data: {
    portfolioEntryId: string;
    symbol: string;
    currentPrice: number;
    previousPrice: number;
    timestamp: string;
  }) => void;

  // Portfolio change events
  "portfolio-entry-added": (data: PortfolioEntry) => void;
  "portfolio-entry-updated": (data: PortfolioEntry) => void;
  "portfolio-entry-deleted": (data: { id: string; symbol: string }) => void;

  // Connection events
  connect: () => void;
  disconnect: (reason: string) => void;
  connect_error: (error: Error) => void;
  reconnect: (attemptNumber: number) => void;
  reconnect_attempt: (attemptNumber: number) => void;
  reconnect_error: (error: Error) => void;
  reconnect_failed: () => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  socket: null,
  isConnected: false,
  connectionError: null,
  reconnectAttempts: 0,
});

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within WebSocketProvider");
  }
  return context;
};

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
}) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  useEffect(() => {
    // Initialize Socket.IO connection
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL!;
    const namespace = process.env.NEXT_PUBLIC_WS_NAMESPACE || "/portfolio";
    const socketInstance = io(`${wsUrl}${namespace}`, {
      path: "/socket.io/",
      transports: ["websocket", "polling"],
      upgrade: true,
      rememberUpgrade: true,
      timeout: 20000,
      forceNew: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    // Connection event handlers
    socketInstance.on("connect", () => {
      console.log("WebSocket connected:", socketInstance.id);
      setIsConnected(true);
      setConnectionError(null);
      setReconnectAttempts(0);
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("WebSocket disconnected:", reason);
      setIsConnected(false);

      if (reason === "io server disconnect") {
        // Server initiated disconnect, reconnect manually
        socketInstance.connect();
      }
    });

    socketInstance.on("connect_error", (error) => {
      console.error("WebSocket connection error:", error);
      setConnectionError(error.message);
      setIsConnected(false);
    });

    socketInstance.on("reconnect", (attemptNumber) => {
      console.log("WebSocket reconnected after", attemptNumber, "attempts");
      setIsConnected(true);
      setConnectionError(null);
      setReconnectAttempts(attemptNumber);
    });

    socketInstance.on("reconnect_attempt", (attemptNumber) => {
      console.log("WebSocket reconnection attempt:", attemptNumber);
      setReconnectAttempts(attemptNumber);
    });

    socketInstance.on("reconnect_error", (error) => {
      console.error("WebSocket reconnection error:", error);
      setConnectionError(`Reconnection failed: ${error.message}`);
    });

    socketInstance.on("reconnect_failed", () => {
      console.error("WebSocket reconnection failed after maximum attempts");
      setConnectionError("Failed to reconnect after maximum attempts");
    });

    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      console.log("🧹 Cleaning up WebSocket connection");
      socketInstance.disconnect();
    };
  }, []);

  const contextValue: WebSocketContextType = {
    socket,
    isConnected,
    connectionError,
    reconnectAttempts,
  };

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};
