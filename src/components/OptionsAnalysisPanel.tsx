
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

  // Enhanced safe string conversion that handles all object types
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      // Handle specific object patterns that might cause rendering issues
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${safeString(value.type)}: ${safeString(value.name)} (${safeString(value.strength)})`;
      }
      if (value && value.value !== undefined) {
        return safeString(value.value);
      }
      if (value && value.signal) {
        return safeString(value.signal);
      }
      // For any other object, safely stringify it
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

  // Safe rendering for options data that might contain objects
  const renderOptionData = (label: string, value: any, formatter?: (v: any) => string) => {
    const displayValue = formatter ? formatter(value) : safeString(value);
    return (
      <div className="flex justify-between items-center">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-medium">{displayValue}</span>
      </div>
    );
  };

  const renderFlowItem = (flow: any, index: number) => {
    const type = safeString(flow?.type || 'Unknown');
    const volume = formatVolume(flow?.volume || 0);
    const premium = formatPrice(flow?.premium || 0);
    const sentiment = safeString(flow?.sentiment || 'Neutral');
    
    return (
      <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <Badge 
            variant="outline" 
            className={getSentimentColor(sentiment)}
          >
            {type}
          </Badge>
          <span className={getSentimentColor(sentiment)}>
            {sentiment}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-slate-400">Volume: </span>
            <span className="text-white">{volume}</span>
          </div>
          <div>
            <span className="text-slate-400">Premium: </span>
            <span className="text-white">{premium}</span>
          </div>
        </div>
      </div>
    );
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
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData ? (
          <div className="space-y-6">
            {/* Put/Call Ratio */}
            {optionsData.putCallRatio && (
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <h4 className="text-white font-medium mb-2">Put/Call Ratio</h4>
                <div className="text-2xl font-bold text-white mb-2">
                  {safeNumber(optionsData.putCallRatio).toFixed(2)}
                </div>
                <div className="text-sm text-slate-300">
                  {safeString(optionsData.putCallInterpretation || 'Market sentiment indicator')}
                </div>
              </div>
            )}

            {/* Options Flow */}
            {optionsData.flow && Array.isArray(optionsData.flow) && optionsData.flow.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Recent Options Flow</h4>
                <div className="space-y-2">
                  {optionsData.flow.slice(0, 5).map((flow: any, index: number) => 
                    renderFlowItem(flow, index)
                  )}
                </div>
              </div>
            )}

            {/* Key Metrics */}
            {optionsData.metrics && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Key Metrics</h4>
                <div className="space-y-2">
                  {renderOptionData('Total Volume', optionsData.metrics.totalVolume, formatVolume)}
                  {renderOptionData('Call Volume', optionsData.metrics.callVolume, formatVolume)}
                  {renderOptionData('Put Volume', optionsData.metrics.putVolume, formatVolume)}
                  {renderOptionData('Implied Volatility', optionsData.metrics.impliedVolatility, (v) => `${safeNumber(v).toFixed(2)}%`)}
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
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
