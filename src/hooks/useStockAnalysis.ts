
import { useState, useEffect } from 'react';
import { StockAnalysisService } from '@/services/stockAnalysisService';
import { useToast } from '@/hooks/use-toast';

export const useStockAnalysis = (symbol: string | null) => {
  const [technicalData, setTechnicalData] = useState(null);
  const [sentimentData, setSentimentData] = useState(null);
  const [optionsData, setOptionsData] = useState(null);
  const [volumeData, setVolumeData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [gammaData, setGammaData] = useState(null);
  const [catalystData, setCatalystData] = useState(null);
  const [tradingData, setTradingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchAnalysis = async (analysisType: string, forceRefresh = false) => {
    if (!symbol) return;

    setLoading(true);
    setError(null);
    
    try {
      let response;
      switch (analysisType) {
        case 'technical':
          response = await StockAnalysisService.getTechnicalAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            if (response.data.error) {
              console.warn('Technical analysis warning:', response.data.error);
              setTechnicalData(response.data);
            } else {
              setTechnicalData(response.data);
              toast({
                title: "Technical Analysis Updated",
                description: `Fetched live technical data for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Technical analysis failed');
          }
          break;
        case 'sentiment':
          response = await StockAnalysisService.getSentimentAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            if (response.data.error) {
              console.warn('Sentiment analysis warning:', response.data.error);
              setSentimentData(response.data);
            } else {
              setSentimentData(response.data);
              toast({
                title: "Sentiment Analysis Updated",
                description: `Analyzed news sentiment for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Sentiment analysis failed');
          }
          break;
        case 'options':
          response = await StockAnalysisService.getOptionsAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setOptionsData(response.data);
            if (!response.data.error) {
              toast({
                title: "Options Analysis Updated",
                description: `Fetched options data for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Options analysis failed');
          }
          break;
        case 'volume':
          response = await StockAnalysisService.getVolumeAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            if (response.data.error) {
              console.warn('Volume analysis warning:', response.data.error);
              setVolumeData(response.data);
            } else {
              setVolumeData(response.data);
              toast({
                title: "Volume Analysis Updated",
                description: `Analyzed volume patterns for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Volume analysis failed');
          }
          break;
        case 'prediction':
          response = await StockAnalysisService.getPredictionAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            if (response.data.error) {
              console.warn('Prediction analysis warning:', response.data.error);
              setPredictionData(response.data);
            } else {
              setPredictionData(response.data);
              toast({
                title: "AI Predictions Updated",
                description: `Generated price predictions for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Prediction analysis failed');
          }
          break;
        case 'gamma':
          response = await StockAnalysisService.getGammaAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setGammaData(response.data);
          } else {
            throw new Error(response.error || 'Gamma analysis failed');
          }
          break;
        case 'catalyst':
          response = await StockAnalysisService.getCatalystAnalysis(symbol, forceRefresh);
          if (response.success && response.data) {
            setCatalystData(response.data);
          } else {
            throw new Error(response.error || 'Catalyst analysis failed');
          }
          break;
        case 'trading':
          response = await StockAnalysisService.getTradingRecommendations(symbol, forceRefresh);
          if (response.success && response.data) {
            if (response.data.error) {
              console.warn('Trading analysis warning:', response.data.error);
              setTradingData(response.data);
            } else {
              setTradingData(response.data);
              toast({
                title: "Trading Recommendations Updated",
                description: `Generated trading strategies for ${symbol}`,
              });
            }
          } else {
            throw new Error(response.error || 'Trading recommendations failed');
          }
          break;
        default:
          throw new Error(`Unknown analysis type: ${analysisType}`);
      }
    } catch (error) {
      console.error(`Error fetching ${analysisType} analysis:`, error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      toast({
        title: "Analysis Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllAnalysis = async (forceRefresh = false) => {
    if (!symbol) return;

    setLoading(true);
    setError(null);
    
    try {
      const response = await StockAnalysisService.getComprehensiveAnalysis(symbol, forceRefresh);
      
      if (response.success && response.data) {
        const data = response.data;
        
        // Handle each analysis type, including errors
        if (data.technical) {
          setTechnicalData(data.technical);
        }
        
        if (data.sentiment) {
          setSentimentData(data.sentiment);
        }
        
        if (data.options) {
          setOptionsData(data.options);
        }
        
        if (data.volume) {
          setVolumeData(data.volume);
        }
        
        if (data.prediction) {
          setPredictionData(data.prediction);
        }

        if (data.gamma) {
          setGammaData(data.gamma);
        }

        if (data.catalyst) {
          setCatalystData(data.catalyst);
        }

        if (data.trading) {
          setTradingData(data.trading);
        }
        
        toast({
          title: "Analysis Complete",
          description: `Updated comprehensive analysis for ${symbol}`,
        });
      } else {
        throw new Error(response.error || "Failed to fetch comprehensive analysis");
      }
    } catch (error) {
      console.error('Error fetching comprehensive analysis:', error);
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      setError(errorMessage);
      toast({
        title: "Analysis Error",
        description: errorMessage,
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
      setGammaData(null);
      setCatalystData(null);
      setTradingData(null);
      setError(null);
      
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
    gammaData,
    catalystData,
    tradingData,
    loading,
    error,
    fetchAnalysis,
    fetchAllAnalysis,
    refreshAnalysis: () => fetchAllAnalysis(true)
  };
};
