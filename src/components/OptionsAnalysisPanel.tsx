
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, DollarSign, RefreshCw, AlertTriangle, Activity } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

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
    fetchAnalysis('options', true);
  };

  const formatVolume = (volume: any) => {
    const numVolume = safeNumber(volume);
    if (numVolume >= 1000000) {
      return `${(numVolume / 1000000).toFixed(1)}M`;
    }
    if (numVolume >= 1000) {
      return `${(numVolume / 1000).toFixed(0)}K`;
    }
    return numVolume.toString();
  };

  const formatPrice = (price: any) => {
    const numPrice = safeNumber(price);
    return `$${numPrice.toFixed(2)}`;
  };

  const getSentimentColor = (sentiment: any) => {
    const sentimentStr = safeString(sentiment).toLowerCase();
    if (sentimentStr.includes('bullish') || sentimentStr.includes('positive')) return 'text-green-400';
    if (sentimentStr.includes('bearish') || sentimentStr.includes('negative')) return 'text-red-400';
    return 'text-yellow-400';
  };

  const renderOptionData = (label: string, value: any, formatter?: (v: any) => string) => {
    const displayValue = formatter ? formatter(value) : safeString(value);
    return (
      <div className="flex justify-between items-center">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-medium">{displayValue}</span>
      </div>
    );
  };

  const getPutCallInterpretation = (ratio: number) => {
    if (ratio > 1.2) return 'Bearish sentiment (high put activity)';
    if (ratio < 0.8) return 'Bullish sentiment (high call activity)';
    return 'Neutral sentiment';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Options Analysis</span>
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
            <p className="text-red-400">Error loading options data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{safeString(optionsData.error)}</p>
            <p className="text-sm text-slate-500">Options data may not be available for this symbol</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData ? (
          <div className="space-y-6">
            {/* Put/Call Ratio */}
            <div className="p-4 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg border border-purple-500/30">
              <h4 className="text-white font-medium mb-2">Put/Call Ratio</h4>
              <div className="text-2xl font-bold text-white mb-2">
                {safeNumber(optionsData.putCallRatio || 0).toFixed(2)}
              </div>
              <div className="text-sm text-slate-300">
                {getPutCallInterpretation(safeNumber(optionsData.putCallRatio || 1))}
              </div>
            </div>

            {/* Key Metrics */}
            <div className="space-y-3">
              <h4 className="text-white font-medium">Key Metrics</h4>
              <div className="space-y-2">
                {renderOptionData('Current Price', optionsData.currentPrice, formatPrice)}
                {renderOptionData('Total Call Volume', optionsData.totalCallVolume, formatVolume)}
                {renderOptionData('Total Put Volume', optionsData.totalPutVolume, formatVolume)}
                {renderOptionData('Call Open Interest', optionsData.totalCallOI, formatVolume)}
                {renderOptionData('Put Open Interest', optionsData.totalPutOI, formatVolume)}
                {renderOptionData('Implied Volatility', optionsData.impliedVolatility, (v) => `${(safeNumber(v) * 100).toFixed(1)}%`)}
              </div>
            </div>

            {/* Most Active Calls */}
            {optionsData.calls && Array.isArray(optionsData.calls) && optionsData.calls.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Most Active Calls</h4>
                <div className="space-y-2">
                  {optionsData.calls.slice(0, 3).map((call: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-green-400 font-medium">
                          ${safeNumber(call.strike).toFixed(2)} Call
                        </span>
                        <span className="text-white">
                          {formatPrice(call.lastPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Vol: {formatVolume(call.volume)} | OI: {formatVolume(call.openInterest)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Most Active Puts */}
            {optionsData.puts && Array.isArray(optionsData.puts) && optionsData.puts.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Most Active Puts</h4>
                <div className="space-y-2">
                  {optionsData.puts.slice(0, 3).map((put: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-red-400 font-medium">
                          ${safeNumber(put.strike).toFixed(2)} Put
                        </span>
                        <span className="text-white">
                          {formatPrice(put.lastPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Vol: {formatVolume(put.volume)} | OI: {formatVolume(put.openInterest)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {safeString(optionsData.summary) || 'Options activity analysis shows current market sentiment and institutional positioning.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options analysis data available</p>
            <p className="text-sm">Options data may not be available for this symbol</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
