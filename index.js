
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { ethers } = require("ethers");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Monad Testnet setup
const provider = new ethers.JsonRpcProvider(process.env.MONAD_RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// In-memory XP store
const xpStore = {};

// Connect endpoint: Simulate XP increment and log dummy transaction
app.post("/connect", async (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: "walletAddress required" });

  // Increment XP
  xpStore[walletAddress] = (xpStore[walletAddress] || 0) + 10;

  // Simulate transaction (mock XP ping)
  try {
    const tx = await wallet.sendTransaction({
      to: walletAddress,
      value: ethers.parseEther("0.00001")
    });
    console.log(`XP ping sent: ${tx.hash}`);
    res.json({ walletAddress, xp: xpStore[walletAddress], txHash: tx.hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Redeem endpoint: Mock XP → MONAD conversion
app.post("/redeem", (req, res) => {
  const { walletAddress, xp } = req.body;
  if (!walletAddress || typeof xp !== "number") return res.status(400).json({ error: "walletAddress and xp required" });

  const tokens = xp * 0.1; // mock conversion
  res.json({ walletAddress, redeemed: `${tokens} MONAD` });
});

// Debug endpoint: Get current XP
app.get("/xp/:walletAddress", (req, res) => {
  const xp = xpStore[req.params.walletAddress] || 0;
  res.json({ walletAddress: req.params.walletAddress, xp });
});

// List all wallets and XP
app.get("/wallets", (req, res) => {
  res.json(xpStore);
});

// Reset XP for a wallet
app.post("/xp/reset", (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: "walletAddress required" });
  xpStore[walletAddress] = 0;
  res.json({ walletAddress, xp: 0 });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", network: "Monad Testnet" });
});

// Log all Monad interactions (middleware)
app.use((req, res, next) => {
  if (req.path.startsWith("/connect") || req.path.startsWith("/redeem")) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - Body:`, req.body);
  }
  next();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Aura backend running on port ${PORT}`);
});