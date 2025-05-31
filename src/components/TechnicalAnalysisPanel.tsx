
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Activity, TrendingUp, TrendingDown, Minus, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TechnicalAnalysisPanelProps {
  symbol: string;
  detailed?: boolean;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({
  symbol,
  detailed = false
}) => {
  const { technicalData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'bullish': return <TrendingUp className="h-4 w-4 text-green-400" />;
      case 'bearish': return <TrendingDown className="h-4 w-4 text-red-400" />;
      default: return <Minus className="h-4 w-4 text-yellow-400" />;
    }
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'bullish': return 'border-green-400 text-green-400';
      case 'bearish': return 'border-red-400 text-red-400';
      default: return 'border-yellow-400 text-yellow-400';
    }
  };

  const getSignalFromValue = (value: number, type: string) => {
    if (type === 'rsi') {
      if (value < 30) return 'bullish';
      if (value > 70) return 'bearish';
      return 'neutral';
    }
    if (type === 'macd') {
      return value > 0 ? 'bullish' : 'bearish';
    }
    return 'neutral';
  };

  const handleRefresh = () => {
    fetchAnalysis('technical', true);
  };

  const formatNumber = (num: number | undefined | null) => {
    if (num === undefined || num === null || isNaN(num)) return 'N/A';
    return num.toFixed(2);
  };

  const formatPrice = (price: number | undefined | null) => {
    if (price === undefined || price === null || isNaN(price)) return 'N/A';
    return `$${price.toFixed(2)}`;
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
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
        {technicalData?.dataSources && (
          <DataSourceLabel 
            source={technicalData.dataSources.price}
            status={technicalData.dataSources.status}
            timestamp={technicalData.timestamp}
          />
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse flex items-center justify-between">
                <div className="h-4 bg-slate-700 rounded w-1/3"></div>
                <div className="h-6 bg-slate-700 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading technical data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : technicalData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{technicalData.error}</p>
            {technicalData.dataSources && (
              <DataSourceLabel 
                source={technicalData.dataSources.price}
                status={technicalData.dataSources.status}
                className="justify-center mt-4"
              />
            )}
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : technicalData ? (
          <div className="space-y-4">
            {detailed && technicalData.indicators && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Current Price</div>
                  <div className="text-lg font-bold text-white">
                    {formatPrice(technicalData.indicators.currentPrice)}
                  </div>
                </div>
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">RSI (14)</div>
                  <div className="text-lg font-bold text-white">
                    {formatNumber(technicalData.indicators.rsi)}
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {technicalData.indicators && (
                <>
                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(getSignalFromValue(technicalData.indicators.rsi || 50, 'rsi'))}
                        <span className="text-white font-medium text-sm">RSI (14)</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {(technicalData.indicators.rsi || 50) < 30 ? 'Oversold - Potential Buy' : 
                         (technicalData.indicators.rsi || 50) > 70 ? 'Overbought - Potential Sell' : 'Neutral Range'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(getSignalFromValue(technicalData.indicators.rsi || 50, 'rsi'))}>
                      {formatNumber(technicalData.indicators.rsi)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(getSignalFromValue(technicalData.indicators.macd || 0, 'macd'))}
                        <span className="text-white font-medium text-sm">MACD</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {(technicalData.indicators.macd || 0) > (technicalData.indicators.macdSignal || 0) ? 'Bullish - Above Signal' : 'Bearish - Below Signal'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(getSignalFromValue(technicalData.indicators.macd || 0, 'macd'))}>
                      {formatNumber(technicalData.indicators.macd)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon((technicalData.indicators.currentPrice || 0) > (technicalData.indicators.sma20 || 0) ? 'bullish' : 'bearish')}
                        <span className="text-white font-medium text-sm">20-Day SMA</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Price {(technicalData.indicators.currentPrice || 0) > (technicalData.indicators.sma20 || 0) ? 'Above' : 'Below'} Moving Average
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor((technicalData.indicators.currentPrice || 0) > (technicalData.indicators.sma20 || 0) ? 'bullish' : 'bearish')}>
                      {formatPrice(technicalData.indicators.sma20)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon((technicalData.indicators.volume || 0) > (technicalData.indicators.avgVolume || 0) ? 'bullish' : 'neutral')}
                        <span className="text-white font-medium text-sm">Volume vs Average</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {(technicalData.indicators.volume || 0) > (technicalData.indicators.avgVolume || 0) ? 'Above Average - Strong Interest' : 'Below Average - Low Interest'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor((technicalData.indicators.volume || 0) > (technicalData.indicators.avgVolume || 0) ? 'bullish' : 'neutral')}>
                      {((technicalData.indicators.volume || 0) / 1000000).toFixed(1)}M
                    </Badge>
                  </div>
                </>
              )}

              {technicalData.signals && technicalData.signals.length > 0 && (
                <div className="mt-4 p-3 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Active Trading Signals</h4>
                  <div className="space-y-1">
                    {technicalData.signals.map((signal, index) => (
                      <div key={index} className="text-xs text-green-400 flex items-center">
                        <TrendingUp className="h-3 w-3 mr-2" />
                        {signal}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {technicalData.summary && (
                <div className="mt-4 p-3 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
                  <p className="text-sm text-slate-300">{technicalData.summary}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No technical analysis data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
