
import { ChartDataPoint, RealTimeChartData } from './chartDataReader';

export interface CalculatedTechnicalData {
  // Price Data
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  previousClose: number; // Added this missing property
  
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

export const calculateTechnicalIndicators = (chartData: RealTimeChartData): CalculatedTechnicalData => {
  const { ohlcData, currentPrice, priceChange, priceChangePercent, volume } = chartData;
  const closes = ohlcData.map(bar => bar.close);
  const highs = ohlcData.map(bar => bar.high);
  const lows = ohlcData.map(bar => bar.low);
  const volumes = ohlcData.map(bar => bar.volume);
  
  // Calculate previous close
  const previousClose = ohlcData.length > 1 ? ohlcData[ohlcData.length - 2].close : currentPrice;
  
  // Moving Averages
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const vwap = calculateVWAP(ohlcData.slice(-20)); // 20-period VWAP
  
  // Momentum Indicators
  const rsi = calculateRSI(closes, 14);
  const macdData = calculateMACD(closes);
  const stochastic = calculateStochastic(highs, lows, closes, 14);
  const williamsR = calculateWilliamsR(highs, lows, closes, 14);
  const adx = calculateADX(highs, lows, closes, 14);
  const cci = calculateCCI(highs, lows, closes, 20);
  
  // Volatility
  const atr = calculateATR(highs, lows, closes, 14);
  const bollingerBands = calculateBollingerBands(closes, 20, 2);
  
  // Volume Analysis
  const avgVolume = calculateSMA(volumes, 20);
  const volumeRatio = volume / avgVolume;
  const obv = calculateOBV(closes, volumes);
  
  // Support & Resistance
  const supportResistance = calculateSupportResistance(highs, lows, currentPrice);
  const fibLevels = calculateFibonacciLevels(highs, lows);
  
  // Additional calculations
  const momentum = calculateMomentum(closes, 10);
  const roc = calculateROC(closes, 12);
  const pivotPoint = calculatePivotPoint(ohlcData[ohlcData.length - 1]);
  
  return {
    currentPrice,
    priceChange,
    priceChangePercent,
    previousClose, // Include the calculated previousClose
    rsi,
    macd: macdData.macd,
    macdSignal: macdData.signal,
    macdHistogram: macdData.histogram,
    stochasticK: stochastic.k,
    stochasticD: stochastic.d,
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
    bollingerUpper: bollingerBands.upper,
    bollingerMiddle: bollingerBands.middle,
    bollingerLower: bollingerBands.lower,
    support1: supportResistance.support1,
    support2: supportResistance.support2,
    resistance1: supportResistance.resistance1,
    resistance2: supportResistance.resistance2,
    fibRetrace382: fibLevels.fib382,
    fibRetrace618: fibLevels.fib618,
    momentum,
    roc,
    obv,
    pivotPoint
  };
};

// Technical Indicator Calculation Functions

const calculateSMA = (data: number[], period: number): number => {
  if (data.length < period) return data[data.length - 1] || 0;
  const slice = data.slice(-period);
  return slice.reduce((sum, value) => sum + value, 0) / period;
};

const calculateEMA = (data: number[], period: number): number => {
  if (data.length < period) return data[data.length - 1] || 0;
  
  const multiplier = 2 / (period + 1);
  let ema = calculateSMA(data.slice(0, period), period);
  
  for (let i = period; i < data.length; i++) {
    ema = (data[i] * multiplier) + (ema * (1 - multiplier));
  }
  
  return ema;
};

const calculateRSI = (closes: number[], period: number): number => {
  if (closes.length < period + 1) return 50;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = closes.length - period; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

const calculateMACD = (closes: number[]) => {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const macd = ema12 - ema26;
  
  // Calculate signal line (EMA of MACD)
  const macdHistory = [];
  for (let i = 26; i < closes.length; i++) {
    const ema12_i = calculateEMA(closes.slice(0, i + 1), 12);
    const ema26_i = calculateEMA(closes.slice(0, i + 1), 26);
    macdHistory.push(ema12_i - ema26_i);
  }
  
  const signal = calculateEMA(macdHistory, 9);
  const histogram = macd - signal;
  
  return { macd, signal, histogram };
};

const calculateStochastic = (highs: number[], lows: number[], closes: number[], period: number) => {
  if (closes.length < period) return { k: 50, d: 50 };
  
  const recentHighs = highs.slice(-period);
  const recentLows = lows.slice(-period);
  const currentClose = closes[closes.length - 1];
  
  const highestHigh = Math.max(...recentHighs);
  const lowestLow = Math.min(...recentLows);
  
  const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
  
  // Calculate %D (3-period SMA of %K)
  const kValues = [];
  for (let i = Math.max(0, closes.length - 3); i < closes.length; i++) {
    const periodHighs = highs.slice(Math.max(0, i - period + 1), i + 1);
    const periodLows = lows.slice(Math.max(0, i - period + 1), i + 1);
    const high = Math.max(...periodHighs);
    const low = Math.min(...periodLows);
    kValues.push(((closes[i] - low) / (high - low)) * 100);
  }
  
  const d = kValues.reduce((sum, val) => sum + val, 0) / kValues.length;
  
  return { k, d };
};

const calculateWilliamsR = (highs: number[], lows: number[], closes: number[], period: number): number => {
  if (closes.length < period) return -50;
  
  const recentHighs = highs.slice(-period);
  const recentLows = lows.slice(-period);
  const currentClose = closes[closes.length - 1];
  
  const highestHigh = Math.max(...recentHighs);
  const lowestLow = Math.min(...recentLows);
  
  return ((highestHigh - currentClose) / (highestHigh - lowestLow)) * -100;
};

const calculateADX = (highs: number[], lows: number[], closes: number[], period: number): number => {
  // Simplified ADX calculation
  if (closes.length < period + 1) return 25;
  
  let dmPlus = 0;
  let dmMinus = 0;
  let tr = 0;
  
  for (let i = closes.length - period; i < closes.length; i++) {
    const highDiff = highs[i] - highs[i - 1];
    const lowDiff = lows[i - 1] - lows[i];
    
    dmPlus += Math.max(highDiff > lowDiff && highDiff > 0 ? highDiff : 0, 0);
    dmMinus += Math.max(lowDiff > highDiff && lowDiff > 0 ? lowDiff : 0, 0);
    
    const trueRange = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    tr += trueRange;
  }
  
  const diPlus = (dmPlus / tr) * 100;
  const diMinus = (dmMinus / tr) * 100;
  
  return Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100;
};

const calculateCCI = (highs: number[], lows: number[], closes: number[], period: number): number => {
  if (closes.length < period) return 0;
  
  const typicalPrices = [];
  for (let i = closes.length - period; i < closes.length; i++) {
    typicalPrices.push((highs[i] + lows[i] + closes[i]) / 3);
  }
  
  const sma = typicalPrices.reduce((sum, val) => sum + val, 0) / period;
  const currentTypical = typicalPrices[typicalPrices.length - 1];
  
  const meanDeviation = typicalPrices.reduce((sum, val) => sum + Math.abs(val - sma), 0) / period;
  
  return (currentTypical - sma) / (0.015 * meanDeviation);
};

const calculateATR = (highs: number[], lows: number[], closes: number[], period: number): number => {
  if (closes.length < period + 1) return 0;
  
  let atr = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const trueRange = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    atr += trueRange;
  }
  
  return atr / period;
};

const calculateBollingerBands = (closes: number[], period: number, stdDev: number) => {
  const middle = calculateSMA(closes, period);
  
  if (closes.length < period) return { upper: middle, middle, lower: middle };
  
  const slice = closes.slice(-period);
  const variance = slice.reduce((sum, val) => sum + Math.pow(val - middle, 2), 0) / period;
  const standardDeviation = Math.sqrt(variance);
  
  return {
    upper: middle + (standardDeviation * stdDev),
    middle,
    lower: middle - (standardDeviation * stdDev)
  };
};

const calculateVWAP = (ohlcData: ChartDataPoint[]): number => {
  let totalVolume = 0;
  let totalVolumePrice = 0;
  
  ohlcData.forEach(bar => {
    const typicalPrice = (bar.high + bar.low + bar.close) / 3;
    totalVolumePrice += typicalPrice * bar.volume;
    totalVolume += bar.volume;
  });
  
  return totalVolume > 0 ? totalVolumePrice / totalVolume : 0;
};

const calculateOBV = (closes: number[], volumes: number[]): number => {
  let obv = 0;
  for (let i = 1; i < closes.length; i++) {
    if (closes[i] > closes[i - 1]) {
      obv += volumes[i];
    } else if (closes[i] < closes[i - 1]) {
      obv -= volumes[i];
    }
  }
  return obv;
};

const calculateSupportResistance = (highs: number[], lows: number[], currentPrice: number) => {
  const recentHighs = highs.slice(-20).sort((a, b) => b - a);
  const recentLows = lows.slice(-20).sort((a, b) => a - b);
  
  const resistance1 = recentHighs.find(high => high > currentPrice) || currentPrice * 1.05;
  const resistance2 = recentHighs.find(high => high > resistance1) || currentPrice * 1.10;
  
  const support1 = recentLows.slice().reverse().find(low => low < currentPrice) || currentPrice * 0.95;
  const support2 = recentLows.slice().reverse().find(low => low < support1) || currentPrice * 0.90;
  
  return { support1, support2, resistance1, resistance2 };
};

const calculateFibonacciLevels = (highs: number[], lows: number[]) => {
  const recentHigh = Math.max(...highs.slice(-50));
  const recentLow = Math.min(...lows.slice(-50));
  const range = recentHigh - recentLow;
  
  return {
    fib382: recentHigh - (range * 0.382),
    fib618: recentHigh - (range * 0.618)
  };
};

const calculateMomentum = (closes: number[], period: number): number => {
  if (closes.length < period + 1) return 0;
  return closes[closes.length - 1] - closes[closes.length - 1 - period];
};

const calculateROC = (closes: number[], period: number): number => {
  if (closes.length < period + 1) return 0;
  const current = closes[closes.length - 1];
  const past = closes[closes.length - 1 - period];
  return ((current - past) / past) * 100;
};

const calculatePivotPoint = (ohlc: ChartDataPoint): number => {
  return (ohlc.high + ohlc.low + ohlc.close) / 3;
};
