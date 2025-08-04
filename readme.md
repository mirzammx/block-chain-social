# Aura - Uniswap Integration Platform

A modern DeFi platform that integrates Uniswap V3 SDK with a beautiful React frontend and Express backend, running on the Monad testnet.

## Features

### Backend Features
- **Wallet Connection**: Connect wallets and earn XP points
- **XP System**: Track and manage user experience points
- **Token Redemption**: Convert XP to MONAD tokens
- **Uniswap V3 Integration**: Full SDK integration for pool management
- **Monad Testnet Support**: Built for Monad blockchain
- **RESTful API**: Clean API endpoints for frontend integration

### Frontend Features
- **Modern UI**: Beautiful glassmorphism design with Tailwind CSS
- **Responsive Design**: Works on desktop and mobile devices
- **Wallet Integration**: Connect and manage wallet addresses
- **XP Dashboard**: Real-time XP tracking and redemption
- **Uniswap Trading**: Advanced trading interface with position management
- **Pool Management**: Create and manage liquidity positions
- **Real-time Updates**: Live data updates and notifications

## Tech Stack

### Backend
- **Node.js** with Express
- **Ethers.js** for blockchain interaction
- **Uniswap V3 SDK** for DeFi operations
- **Uniswap SDK Core** for token management
- **CORS** enabled for frontend communication

### Frontend
- **React 18** with modern hooks
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Axios** for API communication
- **Uniswap V3 SDK** integration
- **Ethers.js** for wallet functionality

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Monad testnet RPC URL
- Private key for backend wallet

### Backend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env` file in the root directory:
   ```env
   MONAD_RPC_URL=your_monad_rpc_url
   PRIVATE_KEY=your_private_key
   PORT=3000
   ```

3. **Start the backend server**:
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

### Frontend Setup

1. **Navigate to client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

The frontend will run on `http://localhost:3001` and automatically proxy API calls to the backend.

## API Endpoints

### Core Endpoints
- `POST /connect` - Connect wallet and earn XP
- `POST /redeem` - Redeem XP for MONAD tokens
- `GET /xp/:walletAddress` - Get XP for specific wallet
- `GET /wallets` - List all wallets and their XP
- `POST /xp/reset` - Reset XP for a wallet
- `GET /health` - Health check endpoint

### Request Examples

**Connect Wallet**:
```bash
curl -X POST http://localhost:3000/connect \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "0x1234..."}'
```

**Redeem XP**:
```bash
curl -X POST http://localhost:3000/redeem \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "0x1234...", "xp": 100}'
```

## Uniswap Integration

The platform includes full Uniswap V3 SDK integration with the following features:

### Pool Management
- Create and manage liquidity pools
- View pool statistics and TVL
- Monitor pool performance

### Position Management
- Create concentrated liquidity positions
- Set custom tick ranges
- Monitor position performance
- Calculate fees earned

### Trading Operations
- Execute trades with slippage protection
- View trade history
- Monitor token prices

## Usage

### Dashboard
1. Enter your wallet address
2. Click "Connect & Earn XP" to start earning
3. Monitor your XP balance in real-time
4. Redeem XP for MONAD tokens when ready

### Uniswap Trading
1. Navigate to the "Uniswap Trading" tab
2. Select a pool from available options
3. Set liquidity amount and tick range
4. Create positions and monitor performance
5. Manage active positions

## Development

### Project Structure
```
aura-backend/
├── index.js              # Main backend server
├── package.json          # Backend dependencies
├── client/               # React frontend
│   ├── src/
│   │   ├── App.js        # Main React component
│   │   ├── components/   # React components
│   │   └── services/     # API services
│   └── package.json      # Frontend dependencies
└── README.md
```

### Adding New Features
1. Backend: Add new endpoints in `index.js`
2. Frontend: Create new components in `client/src/components/`
3. Services: Add API calls in `client/src/services/`

## Security Notes

- Never commit private keys to version control
- Use environment variables for sensitive data
- Test thoroughly on testnet before mainnet
- Implement proper error handling
- Add rate limiting for production use

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check the API documentation
- Review the console logs
- Ensure all environment variables are set
- Verify Monad testnet connectivity

---

**Built with ❤️ for the DeFi community**
