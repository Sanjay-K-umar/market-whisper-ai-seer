
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TechnicalAnalysisPanelProps {
  symbol: string;
  detailed?: boolean;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({
  symbol,
  detailed = false
}) => {
  const { technicalData, loading, fetchAnalysis } = useStockAnalysis(symbol);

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
        ) : technicalData ? (
          <div className="space-y-4">
            {detailed && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Current Price</div>
                  <div className="text-lg font-bold text-white">
                    ${technicalData.indicators?.currentPrice?.toFixed(2) || 'N/A'}
                  </div>
                </div>
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">RSI (14)</div>
                  <div className="text-lg font-bold text-white">
                    {technicalData.indicators?.rsi?.toFixed(2) || 'N/A'}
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
                        {getSignalIcon(getSignalFromValue(technicalData.indicators.rsi, 'rsi'))}
                        <span className="text-white font-medium text-sm">RSI (14)</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {technicalData.indicators.rsi < 30 ? 'Oversold' : 
                         technicalData.indicators.rsi > 70 ? 'Overbought' : 'Neutral'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(getSignalFromValue(technicalData.indicators.rsi, 'rsi'))}>
                      {technicalData.indicators.rsi?.toFixed(2)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(getSignalFromValue(technicalData.indicators.macd, 'macd'))}
                        <span className="text-white font-medium text-sm">MACD</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {technicalData.indicators.macd > 0 ? 'Above signal line' : 'Below signal line'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(getSignalFromValue(technicalData.indicators.macd, 'macd'))}>
                      {technicalData.indicators.macd?.toFixed(3)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(technicalData.indicators.currentPrice > technicalData.indicators.sma20 ? 'bullish' : 'bearish')}
                        <span className="text-white font-medium text-sm">SMA 20/50</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {technicalData.indicators.currentPrice > technicalData.indicators.sma20 ? 'Above 20-day' : 'Below 20-day'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(technicalData.indicators.currentPrice > technicalData.indicators.sma20 ? 'bullish' : 'bearish')}>
                      ${technicalData.indicators.sma20?.toFixed(2)}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(technicalData.indicators.volume > technicalData.indicators.avgVolume ? 'bullish' : 'neutral')}
                        <span className="text-white font-medium text-sm">Volume</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {technicalData.indicators.volume > technicalData.indicators.avgVolume ? 'Above average' : 'Below average'}
                      </div>
                    </div>
                    <Badge variant="outline" className={getSignalColor(technicalData.indicators.volume > technicalData.indicators.avgVolume ? 'bullish' : 'neutral')}>
                      {(technicalData.indicators.volume / 1000000).toFixed(1)}M
                    </Badge>
                  </div>
                </>
              )}

              {technicalData.signals && technicalData.signals.length > 0 && (
                <div className="mt-4 p-3 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Active Signals</h4>
                  <div className="space-y-1">
                    {technicalData.signals.map((signal, index) => (
                      <div key={index} className="text-xs text-slate-300">• {signal}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {detailed && technicalData.anomalies && (
              <div className="mt-4 p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Anomaly Detection</h4>
                <div className="text-sm text-slate-300">
                  {technicalData.anomalies.count} anomalies detected (threshold: {technicalData.anomalies.threshold})
                </div>
              </div>
            )}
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
