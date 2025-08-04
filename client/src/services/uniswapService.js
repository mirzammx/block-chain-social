import { Pool, Position, nearestUsableTick } from '@uniswap/v3-sdk';
import { Token, CurrencyAmount, Percent, TradeType } from '@uniswap/sdk-core';
import { ethers } from 'ethers';

class UniswapService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.pools = new Map();
  }

  // Initialize the service with provider and signer
  async initialize(provider, signer) {
    this.provider = provider;
    this.signer = signer;
  }

  // Create a token instance
  createToken(address, decimals, symbol, name, chainId) {
    return new Token(chainId, address, decimals, symbol, name);
  }

  // Get pool information
  async getPool(token0, token1, fee) {
    const poolKey = `${token0.address}-${token1.address}-${fee}`;
    
    if (this.pools.has(poolKey)) {
      return this.pools.get(poolKey);
    }

    try {
      // This is a simplified pool creation
      // In a real implementation, you would fetch actual pool data from the blockchain
      const pool = new Pool(
        token0,
        token1,
        fee,
        '0x', // sqrtPriceX96 - would be fetched from contract
        '0', // liquidity - would be fetched from contract
        0 // tick - would be fetched from contract
      );
      
      this.pools.set(poolKey, pool);
      return pool;
    } catch (error) {
      console.error('Error creating pool:', error);
      throw error;
    }
  }

  // Create a position
  createPosition(pool, lowerTick, upperTick, liquidity) {
    try {
      const position = new Position({
        pool,
        liquidity: liquidity.toString(),
        tickLower: lowerTick,
        tickUpper: upperTick
      });
      return position;
    } catch (error) {
      console.error('Error creating position:', error);
      throw error;
    }
  }

  // Calculate position amounts
  calculatePositionAmounts(position) {
    try {
      const amount0 = position.mintAmounts.amount0;
      const amount1 = position.mintAmounts.amount1;
      
      return {
        amount0: amount0.toSignificant(6),
        amount1: amount1.toSignificant(6),
        amount0Raw: amount0.quotient.toString(),
        amount1Raw: amount1.quotient.toString()
      };
    } catch (error) {
      console.error('Error calculating position amounts:', error);
      throw error;
    }
  }

  // Get position value
  getPositionValue(position, token0Price, token1Price) {
    try {
      const value0 = position.mintAmounts.amount0.multiply(token0Price);
      const value1 = position.mintAmounts.amount1.multiply(token1Price);
      return value0.add(value1);
    } catch (error) {
      console.error('Error calculating position value:', error);
      throw error;
    }
  }

  // Calculate fees earned
  calculateFeesEarned(position, pool) {
    try {
      const fees = position.mintAmounts;
      return {
        feeAmount0: fees.amount0.toSignificant(6),
        feeAmount1: fees.amount1.toSignificant(6)
      };
    } catch (error) {
      console.error('Error calculating fees:', error);
      throw error;
    }
  }

  // Create a trade
  createTrade(inputToken, outputToken, amount, slippageTolerance = 0.5) {
    try {
      const slippagePercent = new Percent(slippageTolerance, 100);
      
      // This is a simplified trade creation
      // In a real implementation, you would use the actual trade router
      return {
        inputToken,
        outputToken,
        amount,
        slippageTolerance: slippagePercent,
        tradeType: TradeType.EXACT_INPUT
      };
    } catch (error) {
      console.error('Error creating trade:', error);
      throw error;
    }
  }

  // Get pool statistics
  async getPoolStats(pool) {
    try {
      return {
        liquidity: pool.liquidity.toString(),
        sqrtPriceX96: pool.sqrtRatioX96.toString(),
        tick: pool.tick,
        fee: pool.fee,
        token0: pool.token0.symbol,
        token1: pool.token1.symbol
      };
    } catch (error) {
      console.error('Error getting pool stats:', error);
      throw error;
    }
  }

  // Calculate optimal tick range
  calculateOptimalTickRange(currentTick, range = 1000) {
    try {
      const lowerTick = nearestUsableTick(currentTick - range, 60);
      const upperTick = nearestUsableTick(currentTick + range, 60);
      
      return {
        lowerTick,
        upperTick,
        range
      };
    } catch (error) {
      console.error('Error calculating tick range:', error);
      throw error;
    }
  }

  // Validate position parameters
  validatePosition(token0, token1, lowerTick, upperTick, liquidity) {
    const errors = [];
    
    if (!token0 || !token1) {
      errors.push('Both tokens are required');
    }
    
    if (lowerTick >= upperTick) {
      errors.push('Lower tick must be less than upper tick');
    }
    
    if (!liquidity || liquidity <= 0) {
      errors.push('Liquidity must be greater than 0');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Format currency amount
  formatCurrencyAmount(amount, decimals = 6) {
    try {
      return amount.toSignificant(decimals);
    } catch (error) {
      console.error('Error formatting amount:', error);
      return '0';
    }
  }

  // Parse currency amount
  parseCurrencyAmount(amount, token) {
    try {
      return CurrencyAmount.fromRawAmount(token, amount);
    } catch (error) {
      console.error('Error parsing amount:', error);
      throw error;
    }
  }
}

export default new UniswapService(); 