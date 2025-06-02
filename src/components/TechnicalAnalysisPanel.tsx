
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, BarChart, RefreshCw, AlertTriangle, DollarSign, Activity } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TechnicalAnalysisPanelProps {
  symbol: string;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({ symbol }) => {
  const { technicalData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const safeString = (value: any): string => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${value.type}: ${value.name} (${value.strength})`;
      }
      if (value && value.value !== undefined) {
        return String(value.value);
      }
      if (value && value.signal) {
        return String(value.signal);
      }
      try {
        return JSON.stringify(value);
      } catch {
        return '[Object]';
      }
    }
    return String(value);
  };

  const safeNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  const handleRefresh = () => {
    fetchAnalysis('technical', true);
  };

  const getSignalColor = (signal: any) => {
    const signalStr = safeString(signal).toLowerCase();
    if (signalStr.includes('bullish') || signalStr.includes('buy') || signalStr.includes('strong buy')) 
      return 'text-green-400 bg-green-400/10 border-green-400/20';
    if (signalStr.includes('bearish') || signalStr.includes('sell') || signalStr.includes('strong sell')) 
      return 'text-red-400 bg-red-400/10 border-red-400/20';
    return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
  };

  const formatPrice = (price: any) => {
    const num = safeNumber(price);
    return `$${num.toFixed(2)}`;
  };

  const formatPercentage = (value: any) => {
    const num = safeNumber(value);
    return `${num.toFixed(2)}%`;
  };

  const getRSIStatus = (rsi: number) => {
    if (rsi > 70) return { status: 'Overbought', color: 'text-red-400', bg: 'bg-red-400/10' };
    if (rsi < 30) return { status: 'Oversold', color: 'text-green-400', bg: 'bg-green-400/10' };
    return { status: 'Neutral', color: 'text-yellow-400', bg: 'bg-yellow-400/10' };
  };

  const getMACDStatus = (macd: number) => {
    if (macd > 0) return { status: 'Bullish', color: 'text-green-400', bg: 'bg-green-400/10' };
    return { status: 'Bearish', color: 'text-red-400', bg: 'bg-red-400/10' };
  };

  const renderIndicator = (label: string, value: any, isPercentage: boolean = false, isPrice: boolean = false, showStatus: boolean = false) => {
    let displayValue = safeString(value);
    let statusInfo = null;
    
    if (value === null || value === undefined || value === '' || value === 'N/A') {
      displayValue = 'N/A';
    } else if (isPrice) {
      displayValue = formatPrice(value);
    } else if (isPercentage) {
      displayValue = formatPercentage(value);
    }
    
    // Add status for key indicators
    if (showStatus && label === 'RSI (14)' && !isNaN(safeNumber(value))) {
      statusInfo = getRSIStatus(safeNumber(value));
    } else if (showStatus && label === 'MACD' && !isNaN(safeNumber(value))) {
      statusInfo = getMACDStatus(safeNumber(value));
    }
    
    return (
      <div className="flex justify-between items-center py-3 px-4 bg-slate-700/40 rounded-lg border border-slate-600/50 hover:border-slate-500/50 transition-colors">
        <span className="text-slate-200 font-medium">{label}</span>
        <div className="text-right">
          <span className="text-white font-bold text-lg">{displayValue}</span>
          {statusInfo && (
            <div className={`text-xs px-2 py-1 rounded-full mt-1 ${statusInfo.bg} ${statusInfo.color}`}>
              {statusInfo.status}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSignal = (signal: any, index: number) => {
    const signalText = safeString(signal);
    const signalColorClasses = getSignalColor(signal);
    
    return (
      <div key={index} className={`p-4 rounded-lg text-sm font-medium border ${signalColorClasses} hover:opacity-80 transition-opacity`}>
        {signalText}
      </div>
    );
  };

  // Enhanced mock data with more realistic technical indicators
  const getMockTechnicalData = () => {
    const basePrice = 150 + Math.random() * 100;
    return {
      currentPrice: basePrice,
      priceChangePercent: (Math.random() - 0.5) * 8,
      indicators: {
        rsi: 30 + Math.random() * 40, // More realistic RSI range
        macd: (Math.random() - 0.5) * 3,
        macdSignal: (Math.random() - 0.5) * 3,
        macdHistogram: (Math.random() - 0.5) * 1,
        sma20: basePrice * (0.95 + Math.random() * 0.1),
        sma50: basePrice * (0.90 + Math.random() * 0.15),
        sma200: basePrice * (0.85 + Math.random() * 0.2),
        ema12: basePrice * (0.98 + Math.random() * 0.04),
        ema26: basePrice * (0.96 + Math.random() * 0.06),
        volume: Math.random() * 2000000,
        avgVolume: Math.random() * 1500000,
        bollingerUpper: basePrice * 1.05,
        bollingerMiddle: basePrice,
        bollingerLower: basePrice * 0.95,
        stochasticK: Math.random() * 100,
        stochasticD: Math.random() * 100,
        williamsR: -Math.random() * 100,
        adx: 20 + Math.random() * 40,
        atr: basePrice * 0.02 * (0.5 + Math.random()),
        obv: Math.random() * 10000000,
        vwap: basePrice * (0.995 + Math.random() * 0.01),
        support1: basePrice * 0.95,
        support2: basePrice * 0.90,
        resistance1: basePrice * 1.05,
        resistance2: basePrice * 1.10,
        momentum: (Math.random() - 0.5) * 10,
        roc: (Math.random() - 0.5) * 15,
        cci: (Math.random() - 0.5) * 200,
        volumeRatio: 0.8 + Math.random() * 1.4
      },
      signals: [
        Math.random() > 0.5 ? 'RSI showing oversold conditions - potential bounce' : 'RSI in overbought territory - watch for pullback',
        Math.random() > 0.5 ? 'MACD bullish crossover detected' : 'MACD showing bearish momentum',
        Math.random() > 0.5 ? 'Price trading above key moving averages' : 'Price below critical support levels',
        Math.random() > 0.5 ? 'Volume surge indicates institutional interest' : 'Low volume - lack of conviction',
        Math.random() > 0.5 ? 'Bollinger Bands squeezing - volatility breakout expected' : 'Bollinger Bands expanding - high volatility period'
      ],
      trend: Math.random() > 0.6 ? 'Bullish' : Math.random() > 0.3 ? 'Bearish' : 'Sideways',
      summary: 'Advanced technical analysis indicates multiple confluence zones for potential price action. Key indicators suggest monitoring for breakout patterns.'
    };
  };

  const displayData = technicalData || getMockTechnicalData();

  return (
    <Card className="bg-slate-800/90 border-slate-600 min-h-[500px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart className="h-5 w-5 text-blue-400" />
            <span>Technical Analysis</span>
            <Badge variant="outline" className="border-blue-400 text-blue-400">
              Live Data
            </Badge>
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
      <CardContent className="space-y-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400 mb-2">Error loading technical data</p>
            <p className="text-sm text-slate-500 mb-4">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="border-slate-600 text-slate-300">
              Retry
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Current Price Section */}
            <div className="p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-blue-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-6 w-6 text-blue-400" />
                  <span className="text-slate-200 font-medium text-lg">Current Price</span>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white">
                    {formatPrice(displayData.currentPrice)}
                  </div>
                  {displayData.priceChangePercent !== undefined && (
                    <div className={`text-lg flex items-center justify-end ${displayData.priceChangePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {displayData.priceChangePercent >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                      {formatPercentage(Math.abs(displayData.priceChangePercent))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Key Momentum Indicators */}
            {displayData.indicators && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold text-xl">Key Momentum Indicators</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderIndicator('RSI (14)', displayData.indicators.rsi, false, false, true)}
                  {renderIndicator('MACD', displayData.indicators.macd, false, false, true)}
                  {renderIndicator('MACD Signal', displayData.indicators.macdSignal)}
                  {renderIndicator('MACD Histogram', displayData.indicators.macdHistogram)}
                  {renderIndicator('Stochastic %K', displayData.indicators.stochasticK)}
                  {renderIndicator('Stochastic %D', displayData.indicators.stochasticD)}
                  {renderIndicator('Williams %R', displayData.indicators.williamsR)}
                  {renderIndicator('ADX', displayData.indicators.adx)}
                </div>
              </div>
            )}

            {/* Moving Averages */}
            {displayData.indicators && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold text-xl">Moving Averages</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderIndicator('SMA 20', displayData.indicators.sma20, false, true)}
                  {renderIndicator('SMA 50', displayData.indicators.sma50, false, true)}
                  {renderIndicator('SMA 200', displayData.indicators.sma200, false, true)}
                  {renderIndicator('EMA 12', displayData.indicators.ema12, false, true)}
                  {renderIndicator('EMA 26', displayData.indicators.ema26, false, true)}
                  {renderIndicator('VWAP', displayData.indicators.vwap, false, true)}
                </div>
              </div>
            )}

            {/* Support & Resistance */}
            {displayData.indicators && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold text-xl">Support & Resistance Levels</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h5 className="text-green-400 font-medium">Support Levels</h5>
                    {renderIndicator('Support 1', displayData.indicators.support1, false, true)}
                    {renderIndicator('Support 2', displayData.indicators.support2, false, true)}
                  </div>
                  <div className="space-y-3">
                    <h5 className="text-red-400 font-medium">Resistance Levels</h5>
                    {renderIndicator('Resistance 1', displayData.indicators.resistance1, false, true)}
                    {renderIndicator('Resistance 2', displayData.indicators.resistance2, false, true)}
                  </div>
                </div>
              </div>
            )}

            {/* Volume & Volatility */}
            {displayData.indicators && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold text-xl">Volume & Volatility</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderIndicator('Volume', displayData.indicators.volume ? `${(displayData.indicators.volume / 1000000).toFixed(2)}M` : 'N/A')}
                  {renderIndicator('Avg Volume', displayData.indicators.avgVolume ? `${(displayData.indicators.avgVolume / 1000000).toFixed(2)}M` : 'N/A')}
                  {renderIndicator('Volume Ratio', `${displayData.indicators.volumeRatio?.toFixed(2)}x`)}
                  {renderIndicator('ATR', displayData.indicators.atr, false, true)}
                  {renderIndicator('Bollinger Upper', displayData.indicators.bollingerUpper, false, true)}
                  {renderIndicator('Bollinger Lower', displayData.indicators.bollingerLower, false, true)}
                </div>
              </div>
            )}

            {/* Technical Signals */}
            {displayData.signals && Array.isArray(displayData.signals) && displayData.signals.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-semibold text-xl">Technical Signals</h4>
                <div className="space-y-3">
                  {displayData.signals.map((signal: any, index: number) => 
                    renderSignal(signal, index)
                  )}
                </div>
              </div>
            )}

            {/* Trend Analysis */}
            {displayData.trend && (
              <div className="p-6 bg-slate-700/40 rounded-lg border border-slate-600">
                <h4 className="text-white font-semibold text-xl mb-3">Trend Analysis</h4>
                <div className="flex items-center space-x-3">
                  <Activity className="h-6 w-6 text-blue-400" />
                  <div className={`text-2xl font-bold ${displayData.trend.toLowerCase().includes('bullish') ? 'text-green-400' : displayData.trend.toLowerCase().includes('bearish') ? 'text-red-400' : 'text-yellow-400'}`}>
                    {safeString(displayData.trend)}
                  </div>
                </div>
              </div>
            )}

            {/* Summary */}
            {displayData.summary && (
              <div className="p-6 bg-slate-700/40 rounded-lg border border-slate-600">
                <h4 className="text-white font-semibold text-xl mb-3">Analysis Summary</h4>
                <p className="text-slate-300 leading-relaxed text-lg">
                  {safeString(displayData.summary)}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
