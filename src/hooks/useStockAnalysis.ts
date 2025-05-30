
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
          if (response.success && response.data && !response.data.error) {
            setTechnicalData(response.data);
            toast({
              title: "Technical Analysis Updated",
              description: `Fetched real technical data for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Technical analysis failed');
          }
          break;
        case 'sentiment':
          response = await StockAnalysisService.getSentimentAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setSentimentData(response.data);
            toast({
              title: "Sentiment Analysis Updated",
              description: `Analyzed news sentiment for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Sentiment analysis failed');
          }
          break;
        case 'options':
          response = await StockAnalysisService.getOptionsAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setOptionsData(response.data);
            toast({
              title: "Options Analysis Updated",
              description: `Fetched options data for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Options analysis failed');
          }
          break;
        case 'volume':
          response = await StockAnalysisService.getVolumeAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setVolumeData(response.data);
            toast({
              title: "Volume Analysis Updated",
              description: `Analyzed volume patterns for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Volume analysis failed');
          }
          break;
        case 'prediction':
          response = await StockAnalysisService.getPredictionAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setPredictionData(response.data);
            toast({
              title: "AI Predictions Updated",
              description: `Generated price predictions for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Prediction analysis failed');
          }
          break;
        case 'gamma':
          response = await StockAnalysisService.getGammaAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setGammaData(response.data);
            toast({
              title: "Gamma Analysis Updated",
              description: `Analyzed gamma exposure for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Gamma analysis failed');
          }
          break;
        case 'catalyst':
          response = await StockAnalysisService.getCatalystAnalysis(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setCatalystData(response.data);
            toast({
              title: "Catalyst Analysis Updated",
              description: `Found upcoming events for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Catalyst analysis failed');
          }
          break;
        case 'trading':
          response = await StockAnalysisService.getTradingRecommendations(symbol, forceRefresh);
          if (response.success && response.data && !response.data.error) {
            setTradingData(response.data);
            toast({
              title: "Trading Recommendations Updated",
              description: `Generated trading strategies for ${symbol}`,
            });
          } else {
            throw new Error(response.data?.error || response.error || 'Trading recommendations failed');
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
        
        // Handle each analysis type, checking for errors
        if (data.technical && !data.technical.error) {
          setTechnicalData(data.technical);
        } else {
          console.warn('Technical analysis failed:', data.technical?.error);
        }
        
        if (data.sentiment && !data.sentiment.error) {
          setSentimentData(data.sentiment);
        } else {
          console.warn('Sentiment analysis failed:', data.sentiment?.error);
        }
        
        if (data.options && !data.options.error) {
          setOptionsData(data.options);
        } else {
          console.warn('Options analysis failed:', data.options?.error);
        }
        
        if (data.volume && !data.volume.error) {
          setVolumeData(data.volume);
        } else {
          console.warn('Volume analysis failed:', data.volume?.error);
        }
        
        if (data.prediction && !data.prediction.error) {
          setPredictionData(data.prediction);
        } else {
          console.warn('Prediction analysis failed:', data.prediction?.error);
        }

        if (data.gamma && !data.gamma.error) {
          setGammaData(data.gamma);
        } else {
          console.warn('Gamma analysis failed:', data.gamma?.error);
        }

        if (data.catalyst && !data.catalyst.error) {
          setCatalystData(data.catalyst);
        } else {
          console.warn('Catalyst analysis failed:', data.catalyst?.error);
        }

        if (data.trading && !data.trading.error) {
          setTradingData(data.trading);
        } else {
          console.warn('Trading recommendations failed:', data.trading?.error);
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
