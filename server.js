require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory storage
const store = {
  profiles: [
    {
      walletAddress: '0x123',
      name: 'Alex',
      interests: 'Blockchain, DeFi',
      portfolio: 'https://alex.dev',
      mode: 'Professional',
      xp: 10
    },
    {
      walletAddress: '0x456',
      name: 'Sam',
      interests: 'NFTs, Web3',
      portfolio: 'https://sam.io',
      mode: 'Networking',
      xp: 10
    }
  ],
  connections: [],
  transactions: []
};

// Middleware to log requests
app.use((req, res, next) => {
  if (
    req.path.startsWith('/connect') ||
    req.path.startsWith('/profile') ||
    req.path.startsWith('/connect-qr') ||
    req.path.startsWith('/toggle-mode') ||
    req.path.startsWith('/redeem')
  ) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - Body:`, req.body);
  }
  next();
});

// Connect endpoint: Simulate wallet connection
app.post('/connect', (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress required' });

  const existingProfile = store.profiles.find(p => p.walletAddress === walletAddress);
  if (!existingProfile) {
    store.profiles.push({
      walletAddress,
      name: '',
      interests: '',
      portfolio: '',
      mode: 'Networking',
      xp: 10
    });
    const mockTxHash = '0x' + Math.random().toString(16).slice(2, 10);
    store.transactions.push({
      hash: mockTxHash,
      from: '0xmock',
      to: walletAddress,
      value: '0.00001 MONAD'
    });
    return res.json({
      success: true,
      xp: 10,
      txHash: mockTxHash,
      message: `Connected: ${walletAddress}, earned 10 XP`
    });
  }
  res.json({
    success: true,
    xp: existingProfile.xp,
    message: `Connected: ${walletAddress}`
  });
});

// Create/edit profile
app.post('/profile', (req, res) => {
  const { walletAddress, name, interests, portfolio } = req.body;
  if (!walletAddress || !name || !interests) return res.status(400).json({ error: 'walletAddress, name, and interests required' });

  const profileIndex = store.profiles.findIndex(p => p.walletAddress === walletAddress);
  if (profileIndex === -1) return res.status(404).json({ error: 'Wallet not connected' });

  store.profiles[profileIndex] = {
    ...store.profiles[profileIndex],
    name,
    interests,
    portfolio: portfolio || '',
    xp: store.profiles[profileIndex].xp + 10
  };
  const mockTxHash = '0x' + Math.random().toString(16).slice(2, 10);
  store.transactions.push({
    hash: mockTxHash,
    from: '0xmock',
    to: walletAddress,
    value: '0.00001 MONAD'
  });
  res.json({
    success: true,
    profile: store.profiles[profileIndex],
    txHash: mockTxHash,
    message: `Profile updated for ${name}! Earned 10 XP`
  });
});

// Get profile
app.get('/profile/:walletAddress', (req, res) => {
  const { walletAddress } = req.params;
  const profile = store.profiles.find(p => p.walletAddress === walletAddress);
  if (!profile) return res.status(404).json({ error: 'Wallet not found' });

  if (profile.mode === 'Networking') {
    return res.json({
      walletAddress,
      name: profile.name,
      mode: profile.mode,
      xp: profile.xp
    });
  }
  res.json(profile);
});

// QR-based connection
app.post('/connect-qr', (req, res) => {
  const { fromWallet, toWallet } = req.body;
  if (!fromWallet || !toWallet) return res.status(400).json({ error: 'fromWallet and toWallet required' });
  if (fromWallet === toWallet) return res.status(400).json({ error: 'Cannot connect to self' });

  const fromProfile = store.profiles.find(p => p.walletAddress === fromWallet);
  const toProfile = store.profiles.find(p => p.walletAddress === toWallet);
  if (!fromProfile || !toProfile) return res.status(404).json({ error: 'One or both wallets not found' });

  const existingConnection = store.connections.find(
    c => (c.from === fromWallet && c.to === toWallet) || (c.from === toWallet && c.to === fromWallet)
  );
  if (existingConnection) return res.status(400).json({ error: 'Connection already exists' });

  store.connections.push({ from: fromWallet, to: toWallet });
  fromProfile.xp += 5;
  toProfile.xp += 5;
  const mockTxHash = '0x' + Math.random().toString(16).slice(2, 10);
  store.transactions.push({
    hash: mockTxHash,
    from: fromWallet,
    to: toWallet,
    value: '0.00001 MONAD'
  });
  res.json({
    success: true,
    message: `Connected ${fromWallet} to ${toWallet}! Both earned 5 XP`,
    txHash: mockTxHash
  });
});

// Get connections
app.get('/connections/:walletAddress', (req, res) => {
  const { walletAddress } = req.params;
  const userConnections = store.connections
    .filter(c => c.from === walletAddress || c.to === walletAddress)
    .map(c => {
      const otherWallet = c.from === walletAddress ? c.to : c.from;
      const otherProfile = store.profiles.find(p => p.walletAddress === otherWallet);
      return {
        walletAddress: otherWallet,
        name: otherProfile ? otherProfile.name : ''
      };
    });
  res.json(userConnections);
});

// Toggle profile mode
app.post('/toggle-mode', (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress required' });

  const profileIndex = store.profiles.findIndex(p => p.walletAddress === walletAddress);
  if (profileIndex === -1) return res.status(404).json({ error: 'Wallet not found' });

  const newMode = store.profiles[profileIndex].mode === 'Professional' ? 'Networking' : 'Professional';
  store.profiles[profileIndex].mode = newMode;
  res.json({
    success: true,
    mode: newMode,
    message: `Profile mode switched to ${newMode}`
  });
});

// Token redemption endpoint
app.post('/redeem', (req, res) => {
  const { walletAddress, xp } = req.body;
  if (!walletAddress || typeof xp !== 'number' || xp <= 0) {
    return res.status(400).json({ error: 'walletAddress and valid xp required' });
  }

  const profile = store.profiles.find(p => p.walletAddress === walletAddress);
  if (!profile || profile.xp < xp) {
    return res.status(400).json({ error: 'Insufficient XP' });
  }

  profile.xp -= xp;
  if (profile.xp < 0) profile.xp = 0;
  const tokens = (xp * 0.1).toFixed(2);
  const mockTxHash = '0x' + Math.random().toString(16).slice(2, 10);
  store.transactions.push({
    hash: mockTxHash,
    from: '0xmock',
    to: walletAddress,
    value: `${tokens} MONAD`
  });
  res.json({
    success: true,
    redeemed: `${tokens} MONAD`,
    remainingXP: profile.xp,
    txHash: mockTxHash,
    message: `Redeemed ${tokens} MONAD tokens!`
  });
});

// Get transactions
app.get('/transactions', (req, res) => {
  res.json(store.transactions);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', network: 'Mock Web3' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`W3Connect backend running on port ${PORT}`);
});