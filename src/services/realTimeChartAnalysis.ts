
import { extractChartData, setupTradingViewDataListener } from './chartDataReader';
import { calculateTechnicalIndicators, CalculatedTechnicalData } from './technicalIndicators';

export class RealTimeChartAnalysis {
  private static instance: RealTimeChartAnalysis;
  private dataCache: Map<string, { data: CalculatedTechnicalData; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 30000; // 30 seconds

  private constructor() {
    // Set up TradingView data listener
    setupTradingViewDataListener();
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
      console.log(`Returning cached analysis for ${symbol}`);
      return cached.data;
    }

    try {
      console.log(`Extracting chart data for ${symbol}...`);
      
      // Extract chart data
      const chartData = await extractChartData(symbol);
      
      if (!chartData) {
        console.error(`Failed to extract chart data for ${symbol}`);
        return null;
      }

      console.log(`Chart data extracted for ${symbol}:`, {
        currentPrice: chartData.currentPrice,
        dataPoints: chartData.ohlcData.length
      });

      // Calculate technical indicators
      const analysis = calculateTechnicalIndicators(chartData);
      
      // Cache the result
      this.dataCache.set(cacheKey, {
        data: analysis,
        timestamp: Date.now()
      });

      console.log(`Technical analysis completed for ${symbol}:`, {
        rsi: analysis.rsi.toFixed(2),
        macd: analysis.macd.toFixed(3),
        sma20: analysis.sma20.toFixed(2)
      });

      return analysis;
    } catch (error) {
      console.error(`Error analyzing chart data for ${symbol}:`, error);
      return null;
    }
  }

  public clearCache(): void {
    this.dataCache.clear();
  }

  public getCachedSymbols(): string[] {
    return Array.from(this.dataCache.keys());
  }
}

// Export singleton instance
export const realTimeChartAnalysis = RealTimeChartAnalysis.getInstance();
