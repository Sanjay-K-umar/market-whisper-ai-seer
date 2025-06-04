
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, BarChart, RefreshCw, AlertTriangle, DollarSign, Activity } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TechnicalAnalysisPanelProps {
  symbol: string;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({ symbol }) => {
  const { technicalData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('technical', true);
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
      statusInfo = getMACDStatus(value, indicators?.macdSignal || 0);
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

  // Use real technical data from the analysis service
  const indicators = technicalData?.indicators || {};
  const signals = technicalData?.signals || [];
  const trend = technicalData?.trend || 'N/A';

  return (
    <Card className="bg-slate-800/90 border-slate-600 min-h-[700px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart className="h-5 w-5 text-blue-400" />
            <span>Technical Analysis</span>
            <Badge variant="outline" className="border-blue-400 text-blue-400">
              {technicalData ? 'Live Data' : 'Loading...'}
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
      <CardContent className="space-y-8">
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
            <p className="text-slate-400 mt-2">Loading technical analysis...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && (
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
                    {formatPrice(indicators.currentPrice)}
                  </div>
                  <div className={`text-xl flex items-center justify-end mt-2 ${(indicators.priceChangePercent || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {(indicators.priceChangePercent || 0) >= 0 ? <TrendingUp className="h-5 w-5 mr-2" /> : <TrendingDown className="h-5 w-5 mr-2" />}
                    {formatPercentage(Math.abs(indicators.priceChangePercent || 0))}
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
                {renderIndicator('RSI (14)', indicators.rsi, false, false, false, true)}
                {renderIndicator('MACD', indicators.macd, false, false, false, true)}
                {renderIndicator('MACD Signal', indicators.macdSignal)}
                {renderIndicator('MACD Histogram', indicators.macdHistogram)}
                {renderIndicator('Stochastic %K', indicators.stochasticK)}
                {renderIndicator('Stochastic %D', indicators.stochasticD)}
                {renderIndicator('Williams %R', indicators.williamsR)}
                {renderIndicator('ADX', indicators.adx)}
                {renderIndicator('CCI', indicators.cci)}
              </div>
            </div>

            {/* Moving Averages */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Moving Averages</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {renderIndicator('SMA 20', indicators.sma20, false, true)}
                {renderIndicator('SMA 50', indicators.sma50, false, true)}
                {renderIndicator('SMA 200', indicators.sma200, false, true)}
                {renderIndicator('EMA 12', indicators.ema12, false, true)}
                {renderIndicator('EMA 26', indicators.ema26, false, true)}
                {renderIndicator('VWAP', indicators.vwap, false, true)}
              </div>
            </div>

            {/* Support & Resistance Levels */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Support & Resistance Levels</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h5 className="text-green-400 font-medium text-lg">Support Levels</h5>
                  <div className="space-y-4">
                    {renderIndicator('Support 1', indicators.support1, false, true)}
                    {renderIndicator('Support 2', indicators.support2, false, true)}
                    {renderIndicator('Fib 38.2%', indicators.fibRetrace382, false, true)}
                  </div>
                </div>
                <div className="space-y-4">
                  <h5 className="text-red-400 font-medium text-lg">Resistance Levels</h5>
                  <div className="space-y-4">
                    {renderIndicator('Resistance 1', indicators.resistance1, false, true)}
                    {renderIndicator('Resistance 2', indicators.resistance2, false, true)}
                    {renderIndicator('Fib 61.8%', indicators.fibRetrace618, false, true)}
                  </div>
                </div>
              </div>
            </div>

            {/* Volume & Volatility */}
            <div className="space-y-6">
              <h4 className="text-white font-semibold text-2xl">Volume & Volatility</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {renderIndicator('Volume', indicators.volume, false, false, true)}
                {renderIndicator('Avg Volume', indicators.avgVolume, false, false, true)}
                {renderIndicator('Volume Ratio', indicators.volumeRatio, false, false, false)}
                {renderIndicator('ATR', indicators.atr, false, true)}
                {renderIndicator('Bollinger Upper', indicators.bollingerUpper, false, true)}
                {renderIndicator('Bollinger Lower', indicators.bollingerLower, false, true)}
                {renderIndicator('OBV', indicators.obv, false, false, true)}
                {renderIndicator('Momentum', indicators.momentum)}
                {renderIndicator('ROC', indicators.roc)}
              </div>
            </div>

            {/* Technical Signals */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-2xl">Technical Signals</h4>
              {signals.length > 0 ? (
                <div className="space-y-4">
                  {signals.map((signal: string, index: number) => (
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
                <div className={`text-3xl font-bold ${trend.toLowerCase().includes('bullish') ? 'text-green-400' : trend.toLowerCase().includes('bearish') ? 'text-red-400' : 'text-yellow-400'}`}>
                  {trend || 'Analyzing...'}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
