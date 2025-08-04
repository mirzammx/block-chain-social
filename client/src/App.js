import React, { useState, useEffect } from 'react';
import { Wallet, Coins, TrendingUp, Zap, Shield, Activity, Menu, X } from 'lucide-react';
import axios from 'axios';
import UniswapTrading from './components/UniswapTrading';
import './App.css';

function App() {
  const [walletAddress, setWalletAddress] = useState('');
  const [xp, setXp] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

  const showMessage = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const connectWallet = async () => {
    if (!walletAddress) {
      showMessage('Please enter a wallet address', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/connect`, {
        walletAddress
      });
      
      setXp(response.data.xp);
      setIsConnected(true);
      showMessage(`Connected! XP: ${response.data.xp}`);
    } catch (error) {
      showMessage(error.response?.data?.error || 'Connection failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const redeemXP = async () => {
    if (!isConnected) {
      showMessage('Please connect your wallet first', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/redeem`, {
        walletAddress,
        xp
      });
      
      showMessage(`Redeemed: ${response.data.redeemed}`, 'success');
      setXp(0);
    } catch (error) {
      showMessage(error.response?.data?.error || 'Redemption failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkXP = async () => {
    if (!walletAddress) return;
    
    try {
      const response = await axios.get(`${API_BASE_URL}/xp/${walletAddress}`);
      setXp(response.data.xp);
      setIsConnected(response.data.xp > 0);
    } catch (error) {
      console.error('Error checking XP:', error);
    }
  };

  useEffect(() => {
    if (walletAddress) {
      checkXP();
    }
  }, [walletAddress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white/10 backdrop-blur-sm p-2 rounded-lg"
        >
          {sidebarOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-black/20 backdrop-blur-md transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full p-6">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white">
              <span className="gradient-text">Aura</span>
            </h1>
          </div>
          
          <nav className="flex-1 space-y-4">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left p-3 rounded-lg transition-colors ${
                activeTab === 'dashboard' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center">
                <Activity className="w-5 h-5 mr-3" />
                Dashboard
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('uniswap')}
              className={`w-full text-left p-3 rounded-lg transition-colors ${
                activeTab === 'uniswap' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-3" />
                Uniswap Trading
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className={`lg:ml-64 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">
              <span className="gradient-text">Aura</span>
            </h1>
            <p className="text-xl text-gray-300">Uniswap Integration Platform</p>
          </div>

          {/* Message Display */}
          {message && (
            <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
              messageType === 'error' ? 'bg-red-500' : 'bg-green-500'
            } text-white`}>
              {message}
            </div>
          )}

          {/* Dashboard Content */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {/* Wallet Connection Card */}
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center mb-6">
                  <Wallet className="w-8 h-8 text-blue-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">Wallet Connection</h2>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Wallet Address
                    </label>
                    <input
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="Enter your wallet address"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <button
                    onClick={connectWallet}
                    disabled={loading || !walletAddress}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Connect & Earn XP
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* XP Status Card */}
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center mb-6">
                  <Activity className="w-8 h-8 text-green-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">XP Status</h2>
                </div>
                
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-white mb-2">{xp}</div>
                    <div className="text-gray-300">Total XP Earned</div>
                  </div>
                  
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="flex items-center justify-between text-sm text-gray-300">
                      <span>Connection Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        isConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {isConnected ? 'Connected' : 'Disconnected'}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={redeemXP}
                    disabled={loading || !isConnected || xp === 0}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Coins className="w-5 h-5 mr-2" />
                        Redeem XP for MONAD
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Uniswap Integration Card */}
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center mb-6">
                  <TrendingUp className="w-8 h-8 text-purple-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">Uniswap Integration</h2>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-white/10 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-white mb-2">Available Features</h3>
                    <ul className="space-y-2 text-gray-300">
                      <li className="flex items-center">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                        Pool Management
                      </li>
                      <li className="flex items-center">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                        Position Management
                      </li>
                      <li className="flex items-center">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                        Trading Operations
                      </li>
                      <li className="flex items-center">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></div>
                        Liquidity Provision
                      </li>
                    </ul>
                  </div>
                  
                  <button 
                    onClick={() => setActiveTab('uniswap')}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
                  >
                    Go to Trading
                  </button>
                </div>
              </div>

              {/* Security & Stats Card */}
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center mb-6">
                  <Shield className="w-8 h-8 text-yellow-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">Security & Stats</h2>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-white">Monad</div>
                      <div className="text-sm text-gray-300">Network</div>
                    </div>
                    <div className="bg-white/10 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-white">Testnet</div>
                      <div className="text-sm text-gray-300">Environment</div>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-300">Security Status</span>
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                        Secure
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Uniswap Trading Content */}
          {activeTab === 'uniswap' && (
            <div className="max-w-6xl mx-auto">
              <UniswapTrading walletAddress={walletAddress} isConnected={isConnected} />
            </div>
          )}

          {/* Footer */}
          <div className="text-center mt-12 text-gray-400">
            <p>Powered by Uniswap V3 SDK & Monad Testnet</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App; 