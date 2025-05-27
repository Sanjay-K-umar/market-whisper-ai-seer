
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface TechnicalAnalysisPanelProps {
  symbol: string;
  detailed?: boolean;
}

export const TechnicalAnalysisPanel: React.FC<TechnicalAnalysisPanelProps> = ({
  symbol,
  detailed = false
}) => {
  const [technicalData, setTechnicalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTechnicalData = async () => {
      setLoading(true);
      // Mock data for now - replace with actual API calls
      setTimeout(() => {
        setTechnicalData({
          rsi: 67.3,
          macd: 2.4,
          sma20: 182.45,
          sma50: 178.90,
          currentPrice: 185.20,
          support: 180.00,
          resistance: 190.00,
          bollinger: {
            upper: 188.50,
            middle: 185.20,
            lower: 181.90
          },
          indicators: [
            { name: 'RSI (14)', value: 67.3, signal: 'neutral', description: 'Approaching overbought' },
            { name: 'MACD', value: 2.4, signal: 'bullish', description: 'Above signal line' },
            { name: 'SMA 20/50', value: 'Golden Cross', signal: 'bullish', description: '20-day above 50-day' },
            { name: 'Volume', value: 'High', signal: 'bullish', description: 'Above average volume' }
          ]
        });
        setLoading(false);
      }, 1000);
    };

    fetchTechnicalData();
  }, [symbol]);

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

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Activity className="h-5 w-5" />
          <span>Technical Analysis</span>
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
        ) : (
          <div className="space-y-4">
            {detailed && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Current Price</div>
                  <div className="text-lg font-bold text-white">${technicalData.currentPrice}</div>
                </div>
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">RSI (14)</div>
                  <div className="text-lg font-bold text-white">{technicalData.rsi}</div>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {technicalData.indicators.map((indicator: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      {getSignalIcon(indicator.signal)}
                      <span className="text-white font-medium text-sm">{indicator.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{indicator.description}</div>
                  </div>
                  <Badge variant="outline" className={getSignalColor(indicator.signal)}>
                    {indicator.value}
                  </Badge>
                </div>
              ))}
            </div>

            {detailed && (
              <div className="mt-4 p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Key Levels</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-400">Support:</span>
                    <span className="text-red-400 ml-2">${technicalData.support}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Resistance:</span>
                    <span className="text-green-400 ml-2">${technicalData.resistance}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
