
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, BarChart, RefreshCw, AlertTriangle, DollarSign, Activity } from 'lucide-react';
import { realTimeChartAnalysis } from '@/services/realTimeChartAnalysis';
import { CalculatedTechnicalData } from '@/services/technicalIndicators';

interface TechnicalAnalysisPanelProps {
  symbol: string;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({ symbol }) => {
  const [technicalData, setTechnicalData] = useState<CalculatedTechnicalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchTechnicalData = async (forceRefresh = false) => {
    if (!symbol) return;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log(`Fetching technical analysis for ${symbol}...`);
      const analysis = await realTimeChartAnalysis.getAnalysis(symbol, forceRefresh);
      
      if (analysis) {
        setTechnicalData(analysis);
        setLastUpdated(new Date());
        console.log(`Technical analysis loaded for ${symbol}`);
      } else {
        setError('Failed to load technical analysis');
      }
    } catch (err) {
      console.error('Error fetching technical data:', err);
      setError('Error loading technical analysis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTechnicalData();
  }, [symbol]);

  const handleRefresh = () => {
    fetchTechnicalData(true);
  };

  const getSignalColor = (signal: any) => {
    const signalStr = String(signal).toLowerCase();
    if (signalStr.includes('bullish') || signalStr.includes('buy') || signalStr.includes('strong buy')) 
      return 'text-green-400 bg-green-400/10 border-green-400/20';
    if (signalStr.includes('bearish') || signalStr.includes('sell') || signalStr.includes('strong sell')) 
      return 'text-red-400 bg-red-400/10 border-red-400/20';
    return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
  };

  const formatPrice = (price: number) => {
    if (!price || isNaN(price)) return 'N/A';
    return `$${price.toFixed(2)}`;
  };

  const formatPercentage = (value: number) => {
    if (!value || isNaN(value)) return 'N/A';
    return `${value.toFixed(2)}%`;
  };

  const formatVolume = (volume: number) => {
    if (!volume || isNaN(volume)) return 'N/A';
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`;
    }
    return volume.toString();
  };

  const getRSIStatus = (rsi: number) => {
    if (!rsi || isNaN(rsi)) return { status: 'N/A', color: 'text-slate-400', bg: 'bg-slate-400/10' };
    if (rsi > 70) return { status: 'Overbought', color: 'text-red-400', bg: 'bg-red-400/10' };
    if (rsi < 30) return { status: 'Oversold', color: 'text-green-400', bg: 'bg-green-400/10' };
    return { status: 'Neutral', color: 'text-yellow-400', bg: 'bg-yellow-400/10' };
  };

  const getMACDStatus = (macd: number, signal: number) => {
    if (!macd || isNaN(macd) || !signal || isNaN(signal)) return { status: 'N/A', color: 'text-slate-400', bg: 'bg-slate-400/10' };
    if (macd > signal) return { status: 'Bullish', color: 'text-green-400', bg: 'bg-green-400/10' };
    return { status: 'Bearish', color: 'text-red-400', bg: 'bg-red-400/10' };
  };

  const getTrendAnalysis = () => {
    if (!technicalData) return 'Analyzing...';
    
    const { currentPrice, sma20, sma50, sma200, macd, macdSignal, rsi } = technicalData;
    
    const bullishSignals = [];
    const bearishSignals = [];
    
    if (currentPrice > sma20) bullishSignals.push('Above SMA20');
    else bearishSignals.push('Below SMA20');
    
    if (currentPrice > sma50) bullishSignals.push('Above SMA50');
    else bearishSignals.push('Below SMA50');
    
    if (currentPrice > sma200) bullishSignals.push('Above SMA200');
    else bearishSignals.push('Below SMA200');
    
    if (macd > macdSignal) bullishSignals.push('MACD Bullish');
    else bearishSignals.push('MACD Bearish');
    
    if (rsi > 30 && rsi < 70) bullishSignals.push('RSI Neutral');
    else if (rsi > 70) bearishSignals.push('RSI Overbought');
    else bullishSignals.push('RSI Oversold');
    
    const bullishScore = bullishSignals.length;
    const bearishScore = bearishSignals.length;
    
    if (bullishScore > bearishScore + 1) return 'Strong Bullish';
    if (bullishScore > bearishScore) return 'Bullish';
    if (bearishScore > bullishScore + 1) return 'Strong Bearish';
    if (bearishScore > bullishScore) return 'Bearish';
    return 'Neutral';
  };

  const renderIndicator = (label: string, value: number, isPercentage: boolean = false, isPrice: boolean = false, isVolume: boolean = false, showStatus: boolean = false) => {
    let displayValue = 'N/A';
    let statusInfo = null;
    
    if (value !== null && value !== undefined && !isNaN(value)) {
      if (isPrice) {
        displayValue = formatPrice(value);
      } else if (isPercentage) {
        displayValue = formatPercentage(value);
      } else if (isVolume) {
        displayValue = formatVolume(value);
      } else {
        displayValue = value.toFixed(3);
      }
    }
    
    // Add status for key indicators
    if (showStatus && label === 'RSI (14)') {
      statusInfo = getRSIStatus(value);
    } else if (showStatus && label === 'MACD') {
      statusInfo = getMACDStatus(value, technicalData?.macdSignal || 0);
    }
    
    return (
      <div className="flex justify-between items-center py-4 px-5 bg-slate-700/40 rounded-lg border border-slate-600/50 hover:border-slate-500/50 transition-colors min-h-[80px]">
        <span className="text-slate-200 font-medium text-base">{label}</span>
        <div className="text-right">
          <span className={`font-bold text-xl ${displayValue === 'N/A' ? 'text-slate-400' : 'text-white'}`}>
            {displayValue}
          </span>
          {statusInfo && displayValue !== 'N/A' && (
            <div className={`text-xs px-3 py-1 rounded-full mt-2 ${statusInfo.bg} ${statusInfo.color} border`}>
              {statusInfo.status}
            </div>
          )}
        </div>
      </div>
    );
  };

  const generateTechnicalSignals = (): string[] => {
    if (!technicalData) return [];
    
    const signals: string[] = [];
    const { rsi, macd, macdSignal, currentPrice, sma20, sma50, volumeRatio, bollingerUpper, bollingerLower } = technicalData;
    
    // RSI Signals
    if (rsi > 70) signals.push('RSI indicates overbought conditions - consider taking profits');
    else if (rsi < 30) signals.push('RSI shows oversold conditions - potential buying opportunity');
    
    // MACD Signals  
    if (macd > macdSignal) signals.push('MACD bullish crossover - momentum favors upward movement');
    else signals.push('MACD bearish crossover - downward pressure detected');
    
    // Moving Average Signals
    if (currentPrice > sma20 && currentPrice > sma50) {
      signals.push('Price above key moving averages - uptrend intact');
    } else if (currentPrice < sma20 && currentPrice < sma50) {
      signals.push('Price below key moving averages - downtrend continues');
    }
    
    // Volume Signals
    if (volumeRatio > 1.5) signals.push('High volume confirms price movement');
    else if (volumeRatio < 0.7) signals.push('Low volume suggests weak conviction');
    
    // Bollinger Band Signals
    if (currentPrice > bollingerUpper) signals.push('Price above upper Bollinger Band - potential reversal zone');
    else if (currentPrice < bollingerLower) signals.push('Price below lower Bollinger Band - potential bounce zone');
    
    return signals;
  };

  return (
    <Card className="bg-slate-800/90 border-slate-600 min-h-[700px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart className="h-5 w-5 text-blue-400" />
            <span>Technical Analysis</span>
            <Badge variant="outline" className="border-green-400 text-green-400">
              {technicalData ? 'Real Chart Data' : loading ? 'Loading...' : 'No Data'}
            </Badge>
            {lastUpdated && (
              <span className="text-xs text-slate-400">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleRefresh}
            disabled={loading}
            className="text-slate-300 hover:text-white"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
            <p className="text-slate-400 mt-2">Analyzing chart data...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && technicalData && (
          <div className="space-y-8">
            {/* Current Price Section */}
            <div className="p-8 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-blue-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <DollarSign className="h-8 w-8 text-blue-400" />
                  <span className="text-slate-200 font-medium text-2xl">Current Price</span>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold text-white">
                    {formatPrice(technicalData.currentPrice)}
                  </div>
                  <div className={`text-xl flex items-center justify-end mt-2 ${(technicalData.priceChangePercent || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {(technicalData.priceChangePercent || 0) >= 0 ? <TrendingUp className="h-5 w-5 mr-2" /> : <TrendingDown className="h-5 w-5 mr-2" />}
                    {formatPercentage(Math.abs(technicalData.priceChangePercent || 0))}
                  </div>
                </div>
              </div>
            </div>

            {/* Key Momentum Indicators */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl flex items-center">
                <Activity className="h-6 w-6 mr-2 text-green-400" />
                Key Momentum Indicators
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {renderIndicator('RSI (14)', technicalData.rsi, false, false, false, true)}
                {renderIndicator('MACD', technicalData.macd, false, false, false, true)}
                {renderIndicator('MACD Signal', technicalData.macdSignal)}
                {renderIndicator('MACD Histogram', technicalData.macdHistogram)}
                {renderIndicator('Stochastic %K', technicalData.stochasticK)}
                {renderIndicator('Stochastic %D', technicalData.stochasticD)}
                {renderIndicator('Williams %R', technicalData.williamsR)}
                {renderIndicator('ADX', technicalData.adx)}
                {renderIndicator('CCI', technicalData.cci)}
              </div>
            </div>

            {/* Moving Averages */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Moving Averages</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {renderIndicator('SMA 20', technicalData.sma20, false, true)}
                {renderIndicator('SMA 50', technicalData.sma50, false, true)}
                {renderIndicator('SMA 200', technicalData.sma200, false, true)}
                {renderIndicator('EMA 12', technicalData.ema12, false, true)}
                {renderIndicator('EMA 26', technicalData.ema26, false, true)}
                {renderIndicator('VWAP', technicalData.vwap, false, true)}
              </div>
            </div>

            {/* Support & Resistance Levels */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Support & Resistance Levels</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h5 className="text-green-400 font-medium text-lg">Support Levels</h5>
                  <div className="space-y-4">
                    {renderIndicator('Support 1', technicalData.support1, false, true)}
                    {renderIndicator('Support 2', technicalData.support2, false, true)}
                    {renderIndicator('Fib 38.2%', technicalData.fibRetrace382, false, true)}
                  </div>
                </div>
                <div className="space-y-4">
                  <h5 className="text-red-400 font-medium text-lg">Resistance Levels</h5>
                  <div className="space-y-4">
                    {renderIndicator('Resistance 1', technicalData.resistance1, false, true)}
                    {renderIndicator('Resistance 2', technicalData.resistance2, false, true)}
                    {renderIndicator('Fib 61.8%', technicalData.fibRetrace618, false, true)}
                  </div>
                </div>
              </div>
            </div>

            {/* Volume & Volatility */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Volume & Volatility</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {renderIndicator('Volume', technicalData.volume, false, false, true)}
                {renderIndicator('Avg Volume', technicalData.avgVolume, false, false, true)}
                {renderIndicator('Volume Ratio', technicalData.volumeRatio, false, false, false)}
                {renderIndicator('ATR', technicalData.atr, false, true)}
                {renderIndicator('Bollinger Upper', technicalData.bollingerUpper, false, true)}
                {renderIndicator('Bollinger Lower', technicalData.bollingerLower, false, true)}
                {renderIndicator('OBV', technicalData.obv, false, false, true)}
                {renderIndicator('Momentum', technicalData.momentum)}
                {renderIndicator('ROC', technicalData.roc)}
              </div>
            </div>

            {/* Technical Signals */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-2xl">Technical Signals</h4>
              {generateTechnicalSignals().length > 0 ? (
                <div className="space-y-4">
                  {generateTechnicalSignals().map((signal: string, index: number) => (
                    <div key={index} className={`p-5 rounded-lg text-base font-medium border ${getSignalColor(signal)} hover:opacity-80 transition-opacity`}>
                      {signal}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-lg text-base font-medium border text-slate-400 bg-slate-700/40 border-slate-600">
                  No technical signals available
                </div>
              )}
            </div>

            {/* Trend Analysis */}
            <div className="p-8 bg-slate-700/40 rounded-lg border border-slate-600">
              <h4 className="text-white font-semibold text-2xl mb-4">Trend Analysis</h4>
              <div className="flex items-center space-x-4">
                <Activity className="h-8 w-8 text-blue-400" />
                <div className={`text-3xl font-bold ${getTrendAnalysis().toLowerCase().includes('bullish') ? 'text-green-400' : getTrendAnalysis().toLowerCase().includes('bearish') ? 'text-red-400' : 'text-yellow-400'}`}>
                  {getTrendAnalysis()}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
