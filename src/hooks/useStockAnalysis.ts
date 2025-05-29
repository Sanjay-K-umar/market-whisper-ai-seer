
import { useState, useEffect } from 'react';
import { StockAnalysisService } from '@/services/stockAnalysisService';
import { useToast } from '@/hooks/use-toast';

export const useStockAnalysis = (symbol: string | null) => {
  const [technicalData, setTechnicalData] = useState(null);
  const [sentimentData, setSentimentData] = useState(null);
  const [optionsData, setOptionsData] = useState(null);
  const [volumeData, setVolumeData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchAnalysis = async (analysisType: string, forceRefresh = false) => {
    if (!symbol) return;

    setLoading(true);
    try {
      let response;
      switch (analysisType) {
        case 'technical':
          response = await StockAnalysisService.getTechnicalAnalysis(symbol, forceRefresh);
          if (response.success) setTechnicalData(response.data);
          break;
        case 'sentiment':
          response = await StockAnalysisService.getSentimentAnalysis(symbol, forceRefresh);
          if (response.success) setSentimentData(response.data);
          break;
        case 'options':
          response = await StockAnalysisService.getOptionsAnalysis(symbol, forceRefresh);
          if (response.success) setOptionsData(response.data);
          break;
        case 'volume':
          response = await StockAnalysisService.getVolumeAnalysis(symbol, forceRefresh);
          if (response.success) setVolumeData(response.data);
          break;
        case 'prediction':
          response = await StockAnalysisService.getPredictionAnalysis(symbol, forceRefresh);
          if (response.success) setPredictionData(response.data);
          break;
        default:
          return;
      }

      if (!response.success) {
        toast({
          title: "Analysis Error",
          description: response.error || "Failed to fetch analysis data",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error(`Error fetching ${analysisType} analysis:`, error);
      toast({
        title: "Network Error",
        description: "Failed to connect to analysis service",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllAnalysis = async (forceRefresh = false) => {
    if (!symbol) return;

    setLoading(true);
    try {
      const response = await StockAnalysisService.getComprehensiveAnalysis(symbol, forceRefresh);
      
      if (response.success) {
        setTechnicalData(response.data.technical);
        setSentimentData(response.data.sentiment);
        setOptionsData(response.data.options);
        setVolumeData(response.data.volume);
        setPredictionData(response.data.prediction);
        
        toast({
          title: "Analysis Complete",
          description: `Updated analysis for ${symbol}`,
        });
      } else {
        toast({
          title: "Analysis Error",
          description: response.error || "Failed to fetch comprehensive analysis",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error fetching comprehensive analysis:', error);
      toast({
        title: "Network Error",
        description: "Failed to connect to analysis service",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchAllAnalysis();
    }
  }, [symbol]);

  return {
    technicalData,
    sentimentData,
    optionsData,
    volumeData,
    predictionData,
    loading,
    fetchAnalysis,
    fetchAllAnalysis,
    refreshAnalysis: () => fetchAllAnalysis(true)
  };
};
