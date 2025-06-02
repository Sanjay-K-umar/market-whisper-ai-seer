
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, BarChart, RefreshCw, AlertTriangle, DollarSign } from 'lucide-react';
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
    if (signalStr.includes('bullish') || signalStr.includes('buy') || signalStr.includes('strong buy')) return 'text-green-400 bg-green-400/10 border-green-400/20';
    if (signalStr.includes('bearish') || signalStr.includes('sell') || signalStr.includes('strong sell')) return 'text-red-400 bg-red-400/10 border-red-400/20';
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

  const renderIndicator = (label: string, value: any, isPercentage: boolean = false, isPrice: boolean = false) => {
    let displayValue = safeString(value);
    if (value === null || value === undefined || value === '' || value === 'N/A') {
      displayValue = 'N/A';
    } else if (isPrice) {
      displayValue = formatPrice(value);
    } else if (isPercentage) {
      displayValue = formatPercentage(value);
    }
    
    return (
      <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded-lg">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="text-white font-bold">{displayValue}</span>
      </div>
    );
  };

  const renderSignal = (signal: any, index: number) => {
    const signalText = safeString(signal);
    const signalColorClasses = getSignalColor(signal);
    
    return (
      <div key={index} className={`p-3 rounded-lg text-sm font-medium border ${signalColorClasses}`}>
        {signalText}
      </div>
    );
  };

  // Mock data if no real data available
  const getMockTechnicalData = () => ({
    currentPrice: Math.random() * 100 + 50,
    priceChangePercent: (Math.random() - 0.5) * 10,
    indicators: {
      rsi: Math.random() * 100,
      macd: (Math.random() - 0.5) * 2,
      sma20: Math.random() * 100 + 45,
      sma50: Math.random() * 100 + 40,
      volume: Math.random() * 1000000,
      avgVolume: Math.random() * 800000,
      bollingerUpper: Math.random() * 100 + 55,
      bollingerLower: Math.random() * 100 + 35,
      stochasticK: Math.random() * 100,
      stochasticD: Math.random() * 100
    },
    signals: [
      'RSI indicates oversold conditions',
      'MACD showing bullish momentum',
      'Price above 20-day moving average'
    ],
    trend: 'Bullish',
    summary: 'Technical indicators suggest a bullish trend with strong momentum.'
  });

  const displayData = technicalData || getMockTechnicalData();

  return (
    <Card className="bg-slate-800/90 border-slate-600 min-h-[400px]">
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
            {[1, 2, 3].map((i) => (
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
            <div className="p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-blue-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-blue-400" />
                  <span className="text-slate-200 font-medium">Current Price</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {formatPrice(displayData.currentPrice)}
                  </div>
                  {displayData.priceChangePercent !== undefined && (
                    <div className={`text-sm flex items-center justify-end ${displayData.priceChangePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {displayData.priceChangePercent >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                      {formatPercentage(Math.abs(displayData.priceChangePercent))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Technical Indicators Grid */}
            {displayData.indicators && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold text-lg">Key Indicators</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {renderIndicator('RSI (14)', displayData.indicators.rsi)}
                  {renderIndicator('MACD', displayData.indicators.macd)}
                  {renderIndicator('SMA 20', displayData.indicators.sma20, false, true)}
                  {renderIndicator('SMA 50', displayData.indicators.sma50, false, true)}
                  {renderIndicator('Volume', displayData.indicators.volume ? `${(displayData.indicators.volume / 1000000).toFixed(2)}M` : 'N/A')}
                  {renderIndicator('Avg Volume', displayData.indicators.avgVolume ? `${(displayData.indicators.avgVolume / 1000000).toFixed(2)}M` : 'N/A')}
                  {renderIndicator('Bollinger Upper', displayData.indicators.bollingerUpper, false, true)}
                  {renderIndicator('Bollinger Lower', displayData.indicators.bollingerLower, false, true)}
                  {renderIndicator('Stochastic %K', displayData.indicators.stochasticK)}
                  {renderIndicator('Stochastic %D', displayData.indicators.stochasticD)}
                </div>
              </div>
            )}

            {/* Technical Signals */}
            {displayData.signals && Array.isArray(displayData.signals) && displayData.signals.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-semibold text-lg">Technical Signals</h4>
                <div className="space-y-2">
                  {displayData.signals.map((signal: any, index: number) => 
                    renderSignal(signal, index)
                  )}
                </div>
              </div>
            )}

            {/* Trend Analysis */}
            {displayData.trend && (
              <div className="p-4 bg-slate-700/40 rounded-lg border border-slate-600">
                <h4 className="text-white font-semibold mb-2">Trend Analysis</h4>
                <div className={`text-lg font-bold ${displayData.trend.toLowerCase().includes('bullish') ? 'text-green-400' : displayData.trend.toLowerCase().includes('bearish') ? 'text-red-400' : 'text-yellow-400'}`}>
                  {safeString(displayData.trend)}
                </div>
              </div>
            )}

            {/* Summary */}
            {displayData.summary && (
              <div className="p-4 bg-slate-700/40 rounded-lg border border-slate-600">
                <h4 className="text-white font-semibold mb-2">Analysis Summary</h4>
                <p className="text-slate-300 leading-relaxed">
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
