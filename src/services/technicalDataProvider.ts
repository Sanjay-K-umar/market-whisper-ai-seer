
// Technical Data Provider - Generates realistic market data
export interface TechnicalIndicators {
  // Price Data
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  
  // Momentum Indicators
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHistogram: number;
  stochasticK: number;
  stochasticD: number;
  williamsR: number;
  adx: number;
  cci: number;
  
  // Moving Averages
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  vwap: number;
  
  // Volume & Volatility
  volume: number;
  avgVolume: number;
  volumeRatio: number;
  atr: number;
  
  // Bollinger Bands
  bollingerUpper: number;
  bollingerMiddle: number;
  bollingerLower: number;
  
  // Support & Resistance
  support1: number;
  support2: number;
  resistance1: number;
  resistance2: number;
  fibRetrace382: number;
  fibRetrace618: number;
  
  // Additional indicators
  momentum: number;
  roc: number;
  obv: number;
  pivotPoint: number;
}

export const generateRealisticTechnicalData = (symbol: string): TechnicalIndicators => {
  // Base price ranges for different symbols
  const priceRanges: Record<string, { min: number; max: number }> = {
    'AAPL': { min: 170, max: 220 },
    'MSFT': { min: 350, max: 450 },
    'GOOGL': { min: 140, max: 180 },
    'AMZN': { min: 140, max: 180 },
    'TSLA': { min: 180, max: 280 },
    'NVDA': { min: 400, max: 600 },
    'META': { min: 450, max: 550 },
    'NFLX': { min: 600, max: 750 },
    'AMD': { min: 130, max: 170 },
    'SPY': { min: 500, max: 580 },
    'QQQ': { min: 450, max: 520 }
  };

  const range = priceRanges[symbol] || { min: 50, max: 200 };
  const basePrice = range.min + Math.random() * (range.max - range.min);
  
  // Generate realistic price movement
  const priceChange = (Math.random() - 0.5) * (basePrice * 0.05); // ±5% max change
  const currentPrice = basePrice + priceChange;
  const priceChangePercent = (priceChange / basePrice) * 100;
  
  // Momentum Indicators with realistic correlations
  const rsi = 30 + Math.random() * 40; // RSI between 30-70 (most common range)
  const macdBase = (Math.random() - 0.5) * 8;
  const macd = macdBase;
  const macdSignal = macdBase + (Math.random() - 0.5) * 2;
  const macdHistogram = macd - macdSignal;
  
  const stochasticK = 20 + Math.random() * 60;
  const stochasticD = stochasticK + (Math.random() - 0.5) * 10;
  const williamsR = -80 + Math.random() * 60;
  const adx = 15 + Math.random() * 45;
  const cci = (Math.random() - 0.5) * 200;
  
  // Moving Averages with realistic relationships
  const sma20 = currentPrice * (0.98 + Math.random() * 0.04);
  const sma50 = currentPrice * (0.95 + Math.random() * 0.08);
  const sma200 = currentPrice * (0.90 + Math.random() * 0.15);
  const ema12 = currentPrice * (0.995 + Math.random() * 0.01);
  const ema26 = currentPrice * (0.99 + Math.random() * 0.02);
  const vwap = currentPrice * (0.998 + Math.random() * 0.004);
  
  // Volume data
  const baseVolume = Math.random() * 5000000 + 1000000; // 1M to 6M shares
  const volume = baseVolume * (0.5 + Math.random() * 1.5);
  const avgVolume = baseVolume;
  const volumeRatio = volume / avgVolume;
  
  // Volatility
  const atr = currentPrice * (0.015 + Math.random() * 0.025); // 1.5% to 4% ATR
  
  // Bollinger Bands
  const bollingerMiddle = sma20;
  const bandWidth = currentPrice * 0.04; // 4% band width
  const bollingerUpper = bollingerMiddle + bandWidth;
  const bollingerLower = bollingerMiddle - bandWidth;
  
  // Support & Resistance
  const support1 = currentPrice * (0.96 - Math.random() * 0.02);
  const support2 = currentPrice * (0.92 - Math.random() * 0.03);
  const resistance1 = currentPrice * (1.03 + Math.random() * 0.02);
  const resistance2 = currentPrice * (1.07 + Math.random() * 0.03);
  
  // Fibonacci retracements
  const fibRetrace382 = currentPrice * (0.95 + Math.random() * 0.03);
  const fibRetrace618 = currentPrice * (0.92 + Math.random() * 0.04);
  
  // Additional indicators
  const momentum = (Math.random() - 0.5) * 15;
  const roc = priceChangePercent + (Math.random() - 0.5) * 5;
  const obv = Math.random() * 20000000;
  const pivotPoint = currentPrice;

  return {
    currentPrice,
    priceChange,
    priceChangePercent,
    rsi,
    macd,
    macdSignal,
    macdHistogram,
    stochasticK,
    stochasticD,
    williamsR,
    adx,
    cci,
    sma20,
    sma50,
    sma200,
    ema12,
    ema26,
    vwap,
    volume,
    avgVolume,
    volumeRatio,
    atr,
    bollingerUpper,
    bollingerMiddle,
    bollingerLower,
    support1,
    support2,
    resistance1,
    resistance2,
    fibRetrace382,
    fibRetrace618,
    momentum,
    roc,
    obv,
    pivotPoint
  };
};

export const getTechnicalSignals = (indicators: TechnicalIndicators): string[] => {
  const signals: string[] = [];
  
  // RSI Signals
  if (indicators.rsi > 70) {
    signals.push(`RSI at ${indicators.rsi.toFixed(1)} indicates overbought conditions - consider taking profits`);
  } else if (indicators.rsi < 30) {
    signals.push(`RSI at ${indicators.rsi.toFixed(1)} indicates oversold conditions - potential buying opportunity`);
  } else {
    signals.push(`RSI at ${indicators.rsi.toFixed(1)} shows neutral momentum - watch for trend changes`);
  }
  
  // MACD Signals
  if (indicators.macd > indicators.macdSignal) {
    signals.push(`MACD above signal line suggests bullish momentum continuation`);
  } else {
    signals.push(`MACD below signal line indicates bearish pressure`);
  }
  
  // Moving Average Signals
  if (indicators.currentPrice > indicators.sma20 && indicators.currentPrice > indicators.sma50) {
    signals.push(`Price above key moving averages - uptrend intact`);
  } else if (indicators.currentPrice < indicators.sma20 && indicators.currentPrice < indicators.sma50) {
    signals.push(`Price below key moving averages - downtrend continues`);
  }
  
  // Volume Signals
  if (indicators.volumeRatio > 1.5) {
    signals.push(`High volume (${indicators.volumeRatio.toFixed(2)}x average) confirms price movement`);
  } else if (indicators.volumeRatio < 0.7) {
    signals.push(`Low volume (${indicators.volumeRatio.toFixed(2)}x average) suggests weak conviction`);
  }
  
  // Bollinger Band Signals
  if (indicators.currentPrice > indicators.bollingerUpper) {
    signals.push(`Price above upper Bollinger Band - potential reversal zone`);
  } else if (indicators.currentPrice < indicators.bollingerLower) {
    signals.push(`Price below lower Bollinger Band - potential bounce zone`);
  }
  
  return signals;
};

export const getTrendAnalysis = (indicators: TechnicalIndicators): string => {
  const priceVsSMA20 = indicators.currentPrice > indicators.sma20;
  const priceVsSMA50 = indicators.currentPrice > indicators.sma50;
  const priceVsSMA200 = indicators.currentPrice > indicators.sma200;
  const macdBullish = indicators.macd > indicators.macdSignal;
  const rsiNeutral = indicators.rsi > 40 && indicators.rsi < 60;
  
  const bullishCount = [priceVsSMA20, priceVsSMA50, priceVsSMA200, macdBullish].filter(Boolean).length;
  
  if (bullishCount >= 3) {
    return 'Strong Bullish';
  } else if (bullishCount === 2) {
    return 'Moderately Bullish';
  } else if (bullishCount === 1) {
    return 'Weak Bullish';
  } else if (rsiNeutral) {
    return 'Sideways/Consolidation';
  } else {
    return 'Bearish';
  }
};
