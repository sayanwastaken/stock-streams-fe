# Portfolio Dashboard Frontend

A modern, responsive portfolio dashboard built with Next.js 15.5.0 and TypeScript that provides real-time stock portfolio management with live market data updates via WebSocket connections.

## 🚀 Features

- **Real-time Portfolio Tracking**: Live price updates via WebSocket connections
- **Comprehensive Analytics**: Portfolio summary with total investment, current value, P&L
- **Sector Analysis**: Visual breakdown of investments by sector with interactive charts
- **Exchange Support**: NSE/BSE stock tracking with filtering capabilities
- **Responsive Design**: Modern UI built with Tailwind CSS
- **TypeScript**: Full type safety and enhanced developer experience
- **Error Handling**: Graceful error states and connection status indicators

## 🛠️ Technology Stack

- **Framework**: Next.js 15.5.0 with App Router
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 4.x
- **Real-time**: Socket.IO Client 4.x
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks + Context API

## 📦 Installation

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd stream-stock-fe
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env.local` file in the root directory:

   ```env
   # API Configuration
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5090/api
   NEXT_PUBLIC_WS_URL=http://localhost:5090
   NEXT_PUBLIC_WS_NAMESPACE=/portfolio
   ```

4. **Start the development server**:

   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with WebSocket provider
│   ├── page.tsx            # Main dashboard page
│   └── globals.css         # Global styles
├── components/
│   ├── connection-status.tsx    # WebSocket connection indicator
│   ├── portfolio-summary.tsx    # Portfolio overview cards
│   ├── portfolio-table.tsx      # Interactive portfolio table
│   └── sector-chart.tsx         # Sector breakdown chart
├── contexts/
│   └── websocket-context.tsx    # WebSocket connection management
├── hooks/
│   └── use-realtime-portfolio.ts # Real-time portfolio data hook
├── lib/
│   ├── api-client.ts            # Axios HTTP client configuration
│   └── utils.ts                 # Utility functions
├── services/
│   └── portfolio-service.ts     # Portfolio API service functions
├── styles/
│   └── sector-chart.module.css  # Chart component styles
└── types/
    └── portfolio.ts             # TypeScript type definitions
```

## 🔌 API Integration

The frontend connects to a backend API running on port 5090. Key endpoints:

- `GET /api/portfolio` - Fetch all portfolio entries
- `GET /api/portfolio/summary` - Get portfolio summary
- `GET /api/portfolio/by-sector` - Get sector breakdown
- `POST /api/portfolio` - Create new portfolio entry
- `PATCH /api/portfolio/:id` - Update portfolio entry
- `DELETE /api/portfolio/:id` - Delete portfolio entry

### WebSocket Events

Real-time updates are handled via Socket.IO:

- `price-update` - Real-time price changes
- `portfolio-entry-added` - New stock added
- `portfolio-entry-updated` - Stock details updated
- `portfolio-entry-deleted` - Stock removed

## 📱 Components Overview

### Dashboard (`src/app/page.tsx`)

- Main application entry point
- Handles loading states and error conditions
- Responsive layout with header, main content, and footer

### Portfolio Summary (`src/components/portfolio-summary.tsx`)

- Overview cards showing key metrics
- Total investment, current value, P&L
- Profitable vs loss-making stocks count

### Portfolio Table (`src/components/portfolio-table.tsx`)

- Interactive table with sorting and filtering
- Real-time price updates with visual indicators
- Sector and exchange filters

### Sector Chart (`src/components/sector-chart.tsx`)

- Interactive pie chart showing sector distribution
- Responsive design with legend
- Hover tooltips with detailed information

### Connection Status (`src/components/connection-status.tsx`)

- Real-time WebSocket connection indicator
- Shows connection state (Connected/Connecting/Disconnected)
- Reconnection attempt counter

## 🔄 Real-time Features

### WebSocket Integration

- Automatic connection management
- Reconnection with exponential backoff
- Connection status monitoring
- Event-based updates

### Price Updates

- Live stock price changes
- Visual indicators for recent updates
- Automatic P&L recalculation
- Price change animations

## 🎨 UI/UX Features

### Responsive Design

- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly interactions

### Accessibility

- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- High contrast support

### Visual Feedback

- Loading states and skeletons
- Error boundaries and fallbacks
- Toast notifications
- Smooth animations

## 🧪 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Type checking
npm run type-check
```

### Code Quality

- ESLint configuration for code consistency
- TypeScript for type safety
- Modular component architecture
- Clean separation of concerns

## 📊 Data Flow

1. **Initial Load**: Portfolio data fetched via REST API
2. **WebSocket Connection**: Real-time connection established
3. **Live Updates**: Price changes received via WebSocket
4. **State Management**: React hooks manage component state
5. **UI Updates**: Components re-render with new data

## 🔧 Configuration

### Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: Backend API base URL
- `NEXT_PUBLIC_WS_URL`: WebSocket server URL
- `NEXT_PUBLIC_WS_NAMESPACE`: Socket.IO namespace

### Customization

- Colors and themes in Tailwind config
- Chart colors in `src/components/sector-chart.tsx`
- API endpoints in `src/services/portfolio-service.ts`

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Setup

Ensure environment variables are configured for production:

- Update API URLs to production endpoints
- Configure CORS settings on backend
- Set up SSL certificates for HTTPS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the excellent framework
- Tailwind CSS for the utility-first CSS framework
- Recharts for the beautiful chart components
- Socket.IO for real-time communication
