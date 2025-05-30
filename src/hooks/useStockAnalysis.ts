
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
          if (response.success && response.data) {
            setTechnicalData(response.data);
            toast({
              title: "Technical Analysis Updated",
              description: `Fetched real technical data for ${symbol}`,
            });
          }
          break;
        case 'sentiment':
          response = await StockAnalysisService.getSentimentAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setSentimentData(response.data);
            toast({
              title: "Sentiment Analysis Updated",
              description: `Analyzed news sentiment for ${symbol}`,
            });
          }
          break;
        case 'options':
          response = await StockAnalysisService.getOptionsAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setOptionsData(response.data);
            toast({
              title: "Options Analysis Updated",
              description: `Fetched options data for ${symbol}`,
            });
          }
          break;
        case 'volume':
          response = await StockAnalysisService.getVolumeAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setVolumeData(response.data);
            toast({
              title: "Volume Analysis Updated",
              description: `Analyzed volume patterns for ${symbol}`,
            });
          }
          break;
        case 'prediction':
          response = await StockAnalysisService.getPredictionAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setPredictionData(response.data);
            toast({
              title: "AI Predictions Updated",
              description: `Generated price predictions for ${symbol}`,
            });
          }
          break;
        default:
          return;
      }

      if (!response?.success) {
        toast({
          title: "Analysis Error",
          description: response?.error || "Failed to fetch analysis data",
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
      
      if (response.success && response.data) {
        // Handle comprehensive analysis response structure
        const data = response.data;
        
        if (data.technical && !data.technical.error) {
          setTechnicalData(data.technical);
        }
        if (data.sentiment && !data.sentiment.error) {
          setSentimentData(data.sentiment);
        }
        if (data.options && !data.options.error) {
          setOptionsData(data.options);
        }
        if (data.volume && !data.volume.error) {
          setVolumeData(data.volume);
        }
        if (data.prediction && !data.prediction.error) {
          setPredictionData(data.prediction);
        }
        
        toast({
          title: "Analysis Complete",
          description: `Updated comprehensive analysis for ${symbol}`,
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
      // Clear previous data when symbol changes
      setTechnicalData(null);
      setSentimentData(null);
      setOptionsData(null);
      setVolumeData(null);
      setPredictionData(null);
      
      // Fetch new analysis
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
