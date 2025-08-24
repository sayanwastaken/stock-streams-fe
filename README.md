# Stock Streams - Portfolio Dashboard

A real-time stock portfolio tracking application built with Next.js, TypeScript, and WebSocket technology for live market data updates.

## Overview

This application provides real-time portfolio management with live price updates, sector analysis, and comprehensive portfolio analytics. It connects to a backend API and WebSocket server for live data synchronization.

## Technology Stack

- **Frontend Framework**: Next.js 15.5.0 with App Router
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 4.x
- **Real-time Communication**: Socket.IO Client 4.x
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks + Context API
- **Table Management**: TanStack React Table

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with WebSocket provider
│   ├── page.tsx                 # Main dashboard page
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── add-stock-modal.tsx      # Modal for adding new stocks
│   ├── connection-status.tsx    # WebSocket connection indicator
│   ├── exchange-chart.tsx       # Exchange distribution chart
│   ├── portfolio-summary.tsx    # Portfolio overview cards
│   ├── portfolio-table.tsx      # Interactive portfolio table
│   └── sector-chart.tsx         # Sector breakdown chart
├── contexts/                     # React contexts
│   └── websocket-context.tsx    # WebSocket connection management
├── hooks/                        # Custom React hooks
│   └── use-realtime-portfolio.ts # Real-time portfolio data hook
├── lib/                          # Utility libraries
│   ├── api-client.ts            # Axios HTTP client configuration
│   └── utils.ts                 # Utility functions
├── services/                     # API service functions
│   └── portfolio-service.ts     # Portfolio API service
├── styles/                       # Component-specific styles
│   └── sector-chart.module.css  # Chart component styles
└── types/                        # TypeScript type definitions
    └── portfolio.ts             # Portfolio data types
```

## Installation and Setup

### Prerequisites

- Node.js 18+
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd stream-stock-fe
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env.local` file in the root directory:

   ```env
   # API Configuration
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5090/api
   NEXT_PUBLIC_WS_URL=http://localhost:5090
   NEXT_PUBLIC_WS_NAMESPACE=/portfolio
   ```

4. **Start development server**

   ```bash
   npm run dev
   ```

5. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## Core Components

### Dashboard (src/app/page.tsx)

The main application entry point that orchestrates all components and manages the overall layout.

**Key Features:**

- Portfolio data loading and error handling
- Real-time WebSocket integration
- Responsive layout management
- Modal state management for adding stocks

**Usage:**
This component automatically loads when the application starts and manages the overall dashboard state.

### Portfolio Summary (src/components/portfolio-summary.tsx)

Displays key portfolio metrics in card format.

**Props:**

- `portfolio`: Array of PortfolioEntry objects

**Features:**

- Total investment amount
- Current portfolio value
- Total profit/loss with percentage
- Stock count with profitable/loss-making breakdown

**Usage:**

```tsx
<PortfolioSummary portfolio={portfolioData} />
```

### Portfolio Table (src/components/portfolio-table.tsx)

Interactive table displaying portfolio holdings with sorting, filtering, and grouping capabilities.

**Props:**

- `portfolio`: Array of PortfolioEntry objects
- `priceUpdates`: Map of real-time price updates
- `onRefresh`: Function to refresh portfolio data
- `onDelete`: Optional function to delete portfolio entries

**Features:**

- Sortable columns
- Exchange filtering (NSE/BSE)
- Sector grouping with expand/collapse
- Individual stock price refresh
- Bulk market data update
- Real-time price update indicators

**Usage:**

```tsx
<PortfolioTable
  portfolio={portfolio}
  priceUpdates={priceUpdates}
  onRefresh={refreshPortfolio}
  onDelete={handleDeleteStock}
/>
```

### Sector Chart (src/components/sector-chart.tsx)

Interactive pie chart showing portfolio distribution by sector.

**Props:**

- `portfolio`: Array of PortfolioEntry objects

**Features:**

- Responsive pie chart
- Hover tooltips with detailed information
- Color-coded sectors
- Legend with sector breakdowns

**Usage:**

```tsx
<SectorChart portfolio={portfolio} />
```

### Exchange Chart (src/components/exchange-chart.tsx)

Bar chart displaying portfolio distribution by exchange.

**Props:**

- `portfolio`: Array of PortfolioEntry objects

**Features:**

- Responsive bar chart
- Exchange comparison (NSE vs BSE)
- Investment amount visualization

**Usage:**

```tsx
<ExchangeChart portfolio={portfolio} />
```

### Add Stock Modal (src/components/add-stock-modal.tsx)

Modal component for adding new stocks to the portfolio.

**Props:**

- `isOpen`: Boolean to control modal visibility
- `onClose`: Function to close the modal
- `onSuccess`: Callback function when stock is successfully added

**Features:**

- Stock information input form
- Validation for required fields
- API integration for stock addition
- Success/error handling

**Usage:**

```tsx
<AddStockModal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  onSuccess={(stockName) => handleSuccess(stockName)}
/>
```

### Connection Status (src/components/connection-status.tsx)

Displays WebSocket connection status and server information.

**Features:**

- Real-time connection status indicator
- Server status monitoring
- Client count display
- Manual refresh capability

**Usage:**
This component is automatically included in the footer and displays connection information.

## WebSocket Integration

### WebSocket Context (src/contexts/websocket-context.tsx)

Manages WebSocket connections and provides connection state to the application.

**Features:**

- Automatic connection management
- Reconnection with exponential backoff
- Connection status monitoring
- Error handling and recovery

**Usage:**
The context is automatically provided at the root level and can be accessed using the `useWebSocket` hook.

### Real-time Portfolio Hook (src/hooks/use-realtime-portfolio.ts)

Custom hook that manages real-time portfolio data and WebSocket event handling.

**Return Values:**

- `portfolio`: Current portfolio data
- `isLoading`: Loading state indicator
- `error`: Error state if any
- `refreshPortfolio`: Function to manually refresh data
- `priceUpdates`: Map of recent price updates

**WebSocket Events Handled:**

- `price-update`: Real-time price changes
- `portfolio-entry-added`: New stock additions
- `portfolio-entry-updated`: Stock modifications
- `portfolio-entry-deleted`: Stock removals

**Usage:**

```tsx
const { portfolio, isLoading, error, refreshPortfolio, priceUpdates } =
  useRealtimePortfolio();
```

## API Services

### Portfolio Service (src/services/portfolio-service.ts)

Handles all HTTP API calls to the backend server.

**Available Methods:**

- `getPortfolio()`: Fetch all portfolio entries
- `createPortfolioEntry(data)`: Add new stock to portfolio
- `updatePortfolioEntry(id, data)`: Update existing portfolio entry
- `deletePortfolioEntry(id)`: Remove stock from portfolio
- `updateMarketData(id)`: Refresh individual stock price
- `updateAllMarketData()`: Refresh all stock prices
- `getWebSocketStatus()`: Get server connection status

**Usage:**

```tsx
import { PortfolioService } from "@/services/portfolio-service";

// Fetch portfolio data
const portfolio = await PortfolioService.getPortfolio();

// Add new stock
await PortfolioService.createPortfolioEntry(stockData);
```

## Data Types

### Portfolio Entry (src/types/portfolio.ts)

TypeScript interface defining the structure of portfolio data.

**Properties:**

- `id`: Unique identifier
- `stockName`: Company name
- `stockCode`: Stock symbol
- `sector`: Business sector
- `exchange`: Stock exchange (NSE/BSE)
- `quantity`: Number of shares
- `purchasePrice`: Average purchase price
- `currentPrice`: Current market price
- `investmentAmount`: Total invested amount
- `presentValue`: Current market value
- `gainLossAmount`: Profit/loss amount
- `gainLossPercentage`: Profit/loss percentage
- `purchaseDate`: Date of purchase
- `priceUpdatedAt`: Last price update timestamp

## Utility Functions

### Utils (src/lib/utils.ts)

Common utility functions used throughout the application.

**Available Functions:**

- `formatCurrency(amount)`: Format numbers as currency
- `formatPercentage(value)`: Format numbers as percentages
- `calculateStockValues(entry)`: Calculate derived stock values
- `calculatePortfolioMetrics(portfolio)`: Calculate portfolio-level metrics

**Usage:**

```tsx
import { formatCurrency, calculatePortfolioMetrics } from "@/lib/utils";

const formattedAmount = formatCurrency(1234.56);
const metrics = calculatePortfolioMetrics(portfolio);
```

## Configuration

### Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: Backend API base URL
- `NEXT_PUBLIC_WS_URL`: WebSocket server URL
- `NEXT_PUBLIC_WS_NAMESPACE`: Socket.IO namespace

### WebSocket Configuration

- Automatic reconnection enabled
- Exponential backoff strategy
- Connection timeout: 20 seconds
- Maximum reconnection attempts: 5

## Available Scripts

### Development

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

## Real-time Features

### Live Price Updates

- Automatic portfolio synchronization
- Visual indicators for recent updates
- Toast notifications for significant changes (5%+)
- Real-time P&L calculations

### Portfolio Synchronization

- Instant updates when stocks are added/updated/deleted
- Real-time data consistency
- Automatic state management
- No manual refresh required

### Connection Management

- Automatic WebSocket connection
- Connection status monitoring
- Automatic reconnection on disconnection
- Error handling and recovery

## Error Handling

### API Errors

- Network error handling
- User-friendly error messages
- Retry mechanisms for failed requests
- Graceful fallbacks

### WebSocket Errors

- Connection error handling
- Automatic reconnection
- Error state management
- User notification of connection issues

## Performance Optimizations

### State Management

- Efficient React hooks usage
- Optimized re-renders
- Memoized calculations
- Automatic cleanup of unused data

### Real-time Updates

- Debounced price updates
- Efficient data synchronization
- Memory leak prevention
- Optimized event handling

## Browser Compatibility

- Modern browsers with ES6+ support
- Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- Mobile responsive design
- Touch-friendly interactions

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Setup

Ensure production environment variables are configured:

- Update API URLs to production endpoints
- Configure CORS settings on backend
- Set up SSL certificates for HTTPS
- Configure WebSocket server for production

## Troubleshooting

### Common Issues

**WebSocket Connection Failed**

- Verify backend server is running
- Check environment variables
- Ensure firewall allows WebSocket connections
- Verify CORS configuration

**Portfolio Data Not Loading**

- Check API endpoint configuration
- Verify backend API is accessible
- Check browser console for errors
- Verify authentication if required

**Real-time Updates Not Working**

- Check WebSocket connection status
- Verify backend is emitting events
- Check browser console for WebSocket errors
- Ensure proper event handling

### Debug Mode

Enable debug logging by checking browser console for:

- WebSocket connection events
- API request/response logs
- Real-time event logs
- Error messages and stack traces
