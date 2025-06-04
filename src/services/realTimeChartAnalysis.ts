
import { extractChartData, setupTradingViewDataListener } from './chartDataReader';
import { calculateTechnicalIndicators, CalculatedTechnicalData } from './technicalIndicators';

export class RealTimeChartAnalysis {
  private static instance: RealTimeChartAnalysis;
  private dataCache: Map<string, { data: CalculatedTechnicalData; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 15000; // 15 seconds for more frequent updates
  private isInitialized = false;

  private constructor() {
    this.initializeDataListener();
  }

  private initializeDataListener() {
    if (!this.isInitialized) {
      console.log('Initializing enhanced TradingView data listener...');
      setupTradingViewDataListener();
      this.isInitialized = true;
    }
  }

  public static getInstance(): RealTimeChartAnalysis {
    if (!RealTimeChartAnalysis.instance) {
      RealTimeChartAnalysis.instance = new RealTimeChartAnalysis();
    }
    return RealTimeChartAnalysis.instance;
  }

  public async getAnalysis(symbol: string, forceRefresh = false): Promise<CalculatedTechnicalData | null> {
    const cacheKey = symbol.toUpperCase();
    const cached = this.dataCache.get(cacheKey);
    
    // Return cached data if it's fresh and not forcing refresh
    if (!forceRefresh && cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      console.log(`Returning cached analysis for ${symbol} (${((Date.now() - cached.timestamp) / 1000).toFixed(1)}s old)`);
      return cached.data;
    }

    try {
      console.log(`Extracting real chart data for ${symbol}...`);
      
      // Extract chart data with improved real data extraction
      const chartData = await extractChartData(symbol);
      
      if (!chartData) {
        console.error(`Failed to extract chart data for ${symbol}`);
        return null;
      }

      console.log(`Real chart data extracted for ${symbol}:`, {
        currentPrice: chartData.currentPrice.toFixed(2),
        priceChange: chartData.priceChange.toFixed(2),
        priceChangePercent: chartData.priceChangePercent.toFixed(2),
        dataPoints: chartData.ohlcData.length,
        volume: chartData.volume
      });

      // Calculate technical indicators with real data
      const analysis = calculateTechnicalIndicators(chartData);
      
      // Cache the result
      this.dataCache.set(cacheKey, {
        data: analysis,
        timestamp: Date.now()
      });

      console.log(`Technical analysis completed for ${symbol}:`, {
        currentPrice: analysis.currentPrice.toFixed(2),
        rsi: analysis.rsi.toFixed(2),
        macd: analysis.macd.toFixed(3),
        sma20: analysis.sma20.toFixed(2),
        volume: analysis.volume
      });

      return analysis;
    } catch (error) {
      console.error(`Error analyzing chart data for ${symbol}:`, error);
      
      // Try to return cached data even if expired in case of errors
      if (cached) {
        console.log(`Returning expired cached data for ${symbol} due to error`);
        return cached.data;
      }
      
      return null;
    }
  }

  public clearCache(): void {
    console.log('Clearing analysis cache');
    this.dataCache.clear();
  }

  public getCachedSymbols(): string[] {
    return Array.from(this.dataCache.keys());
  }

  public getCacheStats(): { symbol: string; age: number; price: number }[] {
    const stats: { symbol: string; age: number; price: number }[] = [];
    
    for (const [symbol, cached] of this.dataCache.entries()) {
      stats.push({
        symbol,
        age: (Date.now() - cached.timestamp) / 1000,
        price: cached.data.currentPrice
      });
    }
    
    return stats;
  }

  // Method to manually update price if extracted from UI
  public updatePriceFromUI(symbol: string, price: number): void {
    const cacheKey = symbol.toUpperCase();
    const cached = this.dataCache.get(cacheKey);
    
    if (cached && Math.abs(cached.data.currentPrice - price) > 0.01) {
      console.log(`Updating price for ${symbol} from UI: ${cached.data.currentPrice.toFixed(2)} -> ${price.toFixed(2)}`);
      
      // Update the current price in cached data
      cached.data.currentPrice = price;
      cached.timestamp = Date.now();
      
      // Recalculate price-dependent indicators
      const priceChange = price - cached.data.previousClose;
      cached.data.priceChangePercent = (priceChange / cached.data.previousClose) * 100;
      
      this.dataCache.set(cacheKey, cached);
    }
  }
}

// Export singleton instance
export const realTimeChartAnalysis = RealTimeChartAnalysis.getInstance();
