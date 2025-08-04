# W3Connect + Monad Testnet Integration

## Backend Implementation (Node.js)

### 1. Project Setup
```bash
mkdir w3connect-monad
cd w3connect-monad
npm init -y
npm install express cors body-parser ethers dotenv
```

### 2. Create .env file
```env
MONAD_RPC_URL=https://testnet.monad.xyz
PRIVATE_KEY=your_test_wallet_private_key
PORT=3000
```

### 3. server.js
See the provided code in your instructions for a full backend implementation.

## Frontend Implementation (HTML/JS)

Create `index.html` in the project root. See the provided code in your instructions for a full frontend implementation.

## Testing Guide

1. **Start the Backend**
```bash
node server.js
```

2. **Test with Frontend**
   - Open `index.html` in your browser
   - Get test ETH from [Monad Faucet](https://testnet.monad.xyz/)
   - Enter your wallet address and click "Connect Wallet"
   - Check your XP balance and redeem tokens

3. **Test with Postman**
   - POST to `http://localhost:3000/connect`
     ```json
     {
       "walletAddress": "YOUR_WALLET_ADDRESS"
     }
     ```
   - POST to `http://localhost:3000/redeem`
     ```json
     {
       "walletAddress": "YOUR_WALLET_ADDRESS",
       "xp": 10
     }
     ```
   - GET `http://localhost:3000/user/YOUR_WALLET_ADDRESS`
   - GET `http://localhost:3000/transactions`

## Key Features

1. **Wallet Connection**
   - Simulates XP increment (+10 XP per connection)
   - Sends 0.00001 test ETH as a "ping" transaction
   - Returns transaction hash for verification

2. **Token Redemption**
   - Converts XP to tokens at 1 XP = 0.1 MONAD
   - Validates sufficient XP balance
   - Updates remaining XP after redemption

3. **Transaction History**
   - Records all transactions in memory
   - Displays sender, recipient, value, and hash

4. **User Experience**
   - Clean, responsive interface
   - Real-time XP balance updates
   - Transaction history display
   - Error handling with user-friendly messages

## Notes

1. **Security Considerations**
   - This is a demo with in-memory storage (not production-ready)
   - Never expose real private keys in frontend code
   - For production, use proper authentication and persistent storage

2. **Monad Testnet Specifics**
   - Uses Monad's testnet RPC URL
   - Requires test ETH from the faucet
   - All transactions are simulated on testnet

3. **Enhancement Ideas**
   - Add Web3 wallet integration (MetaMask)
   - Implement persistent storage (database)
   - Add real smart contract interaction
   - Create user profiles and leaderboards
   - Implement transaction status polling

---

This implementation provides a complete testing environment for your W3Connect + Monad Testnet integration with both backend and frontend components.
