import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { WebSocketProvider } from "@/contexts/websocket-context";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] }); // Inter is a font from Google Fonts

export const metadata: Metadata = {
  title: "Stock Streams - Portfolio Dashboard",
  description: "Real-time stock portfolio management dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WebSocketProvider>
          {children}
          <ToastContainer
            position="top-right"
            autoClose={2000}
            style={{
              color: "var(--foreground)",
            }}
            hideProgressBar={true}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </WebSocketProvider>
      </body>
    </html>
  );
}
