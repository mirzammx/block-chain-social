import React, { useState, useEffect } from 'react';
import { TrendingUp, Plus, Minus, DollarSign, Activity } from 'lucide-react';
import uniswapService from '../services/uniswapService';

const UniswapTrading = ({ walletAddress, isConnected }) => {
  const [pools, setPools] = useState([]);
  const [positions, setPositions] = useState([]);
  const [selectedPool, setSelectedPool] = useState(null);
  const [liquidity, setLiquidity] = useState('');
  const [lowerTick, setLowerTick] = useState('');
  const [upperTick, setUpperTick] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Mock token data for demonstration
  const mockTokens = {
    USDC: { address: '0xA0b86a33E6441b8c4C8C8C8C8C8C8C8C8C8C8C8', decimals: 6, symbol: 'USDC', name: 'USD Coin' },
    ETH: { address: '0xB0b86a33E6441b8c4C8C8C8C8C8C8C8C8C8C8C8', decimals: 18, symbol: 'ETH', name: 'Ethereum' },
    MONAD: { address: '0xC0b86a33E6441b8c4C8C8C8C8C8C8C8C8C8C8C8', decimals: 18, symbol: 'MONAD', name: 'Monad Token' }
  };

  const showMessage = (msg, type = 'info') => {
    setMessage({ text: msg, type });
    setTimeout(() => setMessage(''), 5000);
  };

  // Create a new position
  const createPosition = async () => {
    if (!isConnected) {
      showMessage('Please connect your wallet first', 'error');
      return;
    }

    if (!selectedPool || !liquidity || !lowerTick || !upperTick) {
      showMessage('Please fill in all fields', 'error');
      return;
    }

    setLoading(true);
    try {
      const token0 = uniswapService.createToken(
        mockTokens.USDC.address,
        mockTokens.USDC.decimals,
        mockTokens.USDC.symbol,
        mockTokens.USDC.name,
        1 // chainId
      );

      const token1 = uniswapService.createToken(
        mockTokens.ETH.address,
        mockTokens.ETH.decimals,
        mockTokens.ETH.symbol,
        mockTokens.ETH.name,
        1 // chainId
      );

      const pool = await uniswapService.getPool(token0, token1, 3000); // 0.3% fee
      const position = uniswapService.createPosition(
        pool,
        parseInt(lowerTick),
        parseInt(upperTick),
        parseFloat(liquidity)
      );

      const amounts = uniswapService.calculatePositionAmounts(position);
      
      const newPosition = {
        id: Date.now(),
        pool: `${token0.symbol}/${token1.symbol}`,
        liquidity,
        lowerTick: parseInt(lowerTick),
        upperTick: parseInt(upperTick),
        amounts,
        createdAt: new Date().toISOString()
      };

      setPositions([...positions, newPosition]);
      showMessage('Position created successfully!', 'success');
      
      // Reset form
      setLiquidity('');
      setLowerTick('');
      setUpperTick('');
    } catch (error) {
      showMessage(`Error creating position: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Remove a position
  const removePosition = (positionId) => {
    setPositions(positions.filter(pos => pos.id !== positionId));
    showMessage('Position removed', 'success');
  };

  // Calculate position value
  const calculatePositionValue = (position) => {
    try {
      const amount0Value = parseFloat(position.amounts.amount0) * 1; // USDC price
      const amount1Value = parseFloat(position.amounts.amount1) * 2000; // ETH price
      return (amount0Value + amount1Value).toFixed(2);
    } catch (error) {
      return '0.00';
    }
  };

  // Get pool statistics
  const getPoolStats = async (poolAddress) => {
    try {
      const token0 = uniswapService.createToken(
        mockTokens.USDC.address,
        mockTokens.USDC.decimals,
        mockTokens.USDC.symbol,
        mockTokens.USDC.name,
        1
      );

      const token1 = uniswapService.createToken(
        mockTokens.ETH.address,
        mockTokens.ETH.decimals,
        mockTokens.ETH.symbol,
        mockTokens.ETH.name,
        1
      );

      const pool = await uniswapService.getPool(token0, token1, 3000);
      const stats = await uniswapService.getPoolStats(pool);
      return stats;
    } catch (error) {
      console.error('Error getting pool stats:', error);
      return null;
    }
  };

  useEffect(() => {
    // Initialize mock pools
    const mockPools = [
      { address: '0x1234...', token0: 'USDC', token1: 'ETH', fee: '0.3%', tvl: '$1.2M' },
      { address: '0x5678...', token0: 'USDC', token1: 'MONAD', fee: '0.3%', tvl: '$500K' },
      { address: '0x9abc...', token0: 'ETH', token1: 'MONAD', fee: '1%', tvl: '$800K' }
    ];
    setPools(mockPools);
  }, []);

  return (
    <div className="space-y-6">
      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.type === 'error' ? 'bg-red-500/20 text-red-400' :
          message.type === 'success' ? 'bg-green-500/20 text-green-400' :
          'bg-blue-500/20 text-blue-400'
        }`}>
          {message.text}
        </div>
      )}

      {/* Pool Selection */}
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <TrendingUp className="w-6 h-6 mr-2" />
          Available Pools
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pools.map((pool, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg cursor-pointer transition-all ${
                selectedPool === pool.address
                  ? 'bg-blue-500/20 border-blue-500'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
              onClick={() => setSelectedPool(pool.address)}
            >
              <div className="text-white font-semibold">{pool.token0}/{pool.token1}</div>
              <div className="text-gray-300 text-sm">Fee: {pool.fee}</div>
              <div className="text-gray-300 text-sm">TVL: {pool.tvl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Position Creation */}
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <Plus className="w-6 h-6 mr-2" />
          Create Position
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Liquidity Amount
            </label>
            <input
              type="number"
              value={liquidity}
              onChange={(e) => setLiquidity(e.target.value)}
              placeholder="Enter liquidity"
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Lower Tick
            </label>
            <input
              type="number"
              value={lowerTick}
              onChange={(e) => setLowerTick(e.target.value)}
              placeholder="Lower tick"
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Upper Tick
            </label>
            <input
              type="number"
              value={upperTick}
              onChange={(e) => setUpperTick(e.target.value)}
              placeholder="Upper tick"
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
            />
          </div>
        </div>
        
        <button
          onClick={createPosition}
          disabled={loading || !isConnected}
          className="mt-4 w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <>
              <Plus className="w-5 h-5 mr-2" />
              Create Position
            </>
          )}
        </button>
      </div>

      {/* Active Positions */}
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <Activity className="w-6 h-6 mr-2" />
          Active Positions ({positions.length})
        </h3>
        
        {positions.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            No active positions
          </div>
        ) : (
          <div className="space-y-4">
            {positions.map((position) => (
              <div key={position.id} className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white font-semibold">{position.pool}</div>
                    <div className="text-gray-300 text-sm">
                      Liquidity: {position.liquidity} | 
                      Range: {position.lowerTick} - {position.upperTick}
                    </div>
                    <div className="text-gray-300 text-sm">
                      Amounts: {position.amounts.amount0} / {position.amounts.amount1}
                    </div>
                    <div className="text-green-400 font-semibold">
                      Value: ${calculatePositionValue(position)}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => removePosition(position.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pool Statistics */}
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <DollarSign className="w-6 h-6 mr-2" />
          Pool Statistics
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">{pools.length}</div>
            <div className="text-sm text-gray-300">Total Pools</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">{positions.length}</div>
            <div className="text-sm text-gray-300">Active Positions</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">$2.5M</div>
            <div className="text-sm text-gray-300">Total TVL</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">$45K</div>
            <div className="text-sm text-gray-300">24h Volume</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniswapTrading; 