
import { supabase } from "@/integrations/supabase/client";

export interface StockAnalysisRequest {
  symbol: string;
  analysisType: 'technical' | 'sentiment' | 'options' | 'volume' | 'prediction' | 'gamma' | 'catalyst' | 'trading' | 'comprehensive';
  forceRefresh?: boolean;
}

export interface StockAnalysisResponse {
  success: boolean;
  data?: any;
  error?: string;
  cached?: boolean;
}

export interface TechnicalAnalysisData {
  symbol: string;
  timestamp: string;
  priceData: Array<{
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
  indicators: {
    currentPrice: number;
    sma20: number;
    sma50: number;
    rsi: number;
    macd: number;
    macdSignal: number;
    macdHistogram: number;
    bollingerUpper: number;
    bollingerLower: number;
    stochasticK: number;
    stochasticD: number;
    volume: number;
    avgVolume: number;
  };
  anomalies: {
    count: number;
    recent: Array<{
      date: string;
      return: number;
      zScore: number;
      isAnomaly: boolean;
    }>;
    threshold: number;
  };
  signals: string[];
  summary: string;
}

export interface SentimentAnalysisData {
  symbol: string;
  timestamp: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number;
  confidence: number;
  articles: Array<{
    headline: string;
    sentiment: string;
    score: number;
    source: string;
    publishedAt: string;
  }>;
  entities: Array<{
    text: string;
    count: number;
    type: string;
  }>;
  trends: {
    daily: string;
    weekly: string;
  };
  summary: string;
}

export interface OptionsAnalysisData {
  symbol: string;
  timestamp: string;
  currentPrice: number;
  putCallRatio: number;
  impliedVolatility: number;
  volumeAnalysis: any;
  strikeAnalysis: any;
  summary: string;
}

export interface VolumeAnalysisData {
  symbol: string;
  timestamp: string;
  averageVolume: number;
  volumeTrend: string;
  volumeSpikes: any[];
  volumeProfile: any;
  priceVolumeCorrelation: number;
  summary: string;
}

export interface PredictionAnalysisData {
  symbol: string;
  timestamp: string;
  predictions: {
    nextDay: number;
    nextWeek: number;
    nextMonth: number;
    confidence: number;
  };
  featureImportance: {
    price: number;
    volume: number;
    rsi: number;
    macd: number;
    sentiment: number;
    other: number;
  };
  confidence: number;
  horizon: string;
  models: string[];
  summary: string;
}

export interface ComprehensiveAnalysisData {
  symbol: string;
  timestamp: string;
  technical: TechnicalAnalysisData | { error: string };
  sentiment: SentimentAnalysisData | { error: string };
  options: OptionsAnalysisData | { error: string };
  volume: VolumeAnalysisData | { error: string };
  prediction: PredictionAnalysisData | { error: string };
  comprehensiveSummary: string;
  riskAssessment: {
    level: 'Low' | 'Medium' | 'High';
    factors: string[];
  };
  tradingRecommendation: 'BUY' | 'SELL' | 'HOLD';
}

export class StockAnalysisService {
  static async getAnalysis(request: StockAnalysisRequest): Promise<StockAnalysisResponse> {
    try {
      console.log(`Fetching ${request.analysisType} analysis for ${request.symbol}`);
      
      const { data, error } = await supabase.functions.invoke('stock-analysis', {
        body: request
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching stock analysis:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  static async getTechnicalAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'technical',
      forceRefresh
    });
  }

  static async getSentimentAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'sentiment',
      forceRefresh
    });
  }

  static async getOptionsAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'options',
      forceRefresh
    });
  }

  static async getVolumeAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'volume',
      forceRefresh
    });
  }

  static async getPredictionAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'prediction',
      forceRefresh
    });
  }

  static async getGammaAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'gamma',
      forceRefresh
    });
  }

  static async getCatalystAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'catalyst',
      forceRefresh
    });
  }

  static async getTradingRecommendations(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'trading',
      forceRefresh
    });
  }

  static async getComprehensiveAnalysis(symbol: string, forceRefresh = false): Promise<StockAnalysisResponse> {
    return this.getAnalysis({
      symbol,
      analysisType: 'comprehensive',
      forceRefresh
    });
  }
}
