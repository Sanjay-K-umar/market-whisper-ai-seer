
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
    if (value === null || value === undefined) return '';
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
    if (signalStr.includes('bullish') || signalStr.includes('buy')) return 'text-green-400';
    if (signalStr.includes('bearish') || signalStr.includes('sell')) return 'text-red-400';
    return 'text-yellow-400';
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
    if (isPrice) {
      displayValue = formatPrice(value);
    } else if (isPercentage) {
      displayValue = formatPercentage(value);
    }
    
    return (
      <div className="flex justify-between items-center">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-medium">{displayValue}</span>
      </div>
    );
  };

  const renderSignal = (signal: any, index: number) => {
    const signalText = safeString(signal);
    const signalColor = getSignalColor(signal);
    
    return (
      <div key={index} className={`p-2 rounded text-sm ${signalColor} bg-slate-700/30`}>
        {signalText}
      </div>
    );
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart className="h-5 w-5" />
            <span>Technical Analysis</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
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
            <p className="text-red-400">Error loading technical data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : technicalData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{safeString(technicalData.error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : technicalData ? (
          <div className="space-y-6">
            {/* Current Price Display */}
            {technicalData.currentPrice && (
              <div className="p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-blue-400" />
                    <span className="text-slate-300">Current Price</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">
                      {formatPrice(technicalData.currentPrice)}
                    </div>
                    {technicalData.priceChangePercent && (
                      <div className={`text-sm flex items-center ${technicalData.priceChangePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {technicalData.priceChangePercent >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                        {formatPercentage(technicalData.priceChangePercent)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Technical Indicators */}
            {technicalData.indicators && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Key Indicators</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    {renderIndicator('RSI', technicalData.indicators.rsi)}
                    {renderIndicator('MACD', technicalData.indicators.macd)}
                    {renderIndicator('SMA 20', technicalData.indicators.sma20, false, true)}
                  </div>
                  <div className="space-y-2">
                    {renderIndicator('Volume Ratio', technicalData.indicators.volumeRatio)}
                    {renderIndicator('Price Change', technicalData.indicators.priceChange, true)}
                    {renderIndicator('Trend', technicalData.trend)}
                  </div>
                </div>
              </div>
            )}

            {/* Technical Signals */}
            {technicalData.signals && Array.isArray(technicalData.signals) && technicalData.signals.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Technical Signals</h4>
                <div className="space-y-2">
                  {technicalData.signals.map((signal: any, index: number) => 
                    renderSignal(signal, index)
                  )}
                </div>
              </div>
            )}

            {/* Summary */}
            {technicalData.summary && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
                <p className="text-sm text-slate-300">
                  {safeString(technicalData.summary)}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <BarChart className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No technical analysis data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
