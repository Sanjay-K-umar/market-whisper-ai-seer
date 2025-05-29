
import { supabase } from "@/integrations/supabase/client";

export interface StockAnalysisRequest {
  symbol: string;
  analysisType: 'technical' | 'sentiment' | 'options' | 'volume' | 'prediction' | 'comprehensive';
  forceRefresh?: boolean;
}

export interface StockAnalysisResponse {
  success: boolean;
  data?: any;
  error?: string;
  cached?: boolean;
}

export class StockAnalysisService {
  private static baseUrl = `${supabase.supabaseUrl}/functions/v1`;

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

  static async getTechnicalAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'technical',
      forceRefresh
    });
  }

  static async getSentimentAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'sentiment',
      forceRefresh
    });
  }

  static async getOptionsAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'options',
      forceRefresh
    });
  }

  static async getVolumeAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'volume',
      forceRefresh
    });
  }

  static async getPredictionAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'prediction',
      forceRefresh
    });
  }

  static async getComprehensiveAnalysis(symbol: string, forceRefresh = false) {
    return this.getAnalysis({
      symbol,
      analysisType: 'comprehensive',
      forceRefresh
    });
  }
}
