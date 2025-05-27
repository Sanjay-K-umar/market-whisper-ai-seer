
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Zap, Shield } from 'lucide-react';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const [optionsData, setOptionsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOptionsData = async () => {
      setLoading(true);
      // Mock data for now - replace with actual API calls
      setTimeout(() => {
        setOptionsData({
          impliedVolatility: 28.5,
          putCallRatio: 0.87,
          maxPain: 185.00,
          gamma: {
            exposure: 2.8,
            levels: [
              { strike: 180, gamma: 1200000, type: 'support' },
              { strike: 185, gamma: 2800000, type: 'resistance' },
              { strike: 190, gamma: 1850000, type: 'resistance' },
              { strike: 195, gamma: 950000, type: 'resistance' }
            ]
          },
          flow: [
            { time: '2h ago', type: 'call', strike: 190, volume: 5200, premium: 'high', sentiment: 'bullish' },
            { time: '3h ago', type: 'put', strike: 180, volume: 3800, premium: 'medium', sentiment: 'bearish' },
            { time: '4h ago', type: 'call', strike: 185, volume: 7500, premium: 'high', sentiment: 'bullish' }
          ],
          analysis: {
            bias: 'bullish',
            volatilityTrend: 'increasing',
            nextResistance: 190,
            nextSupport: 180
          }
        });
        setLoading(false);
      }, 1000);
    };

    fetchOptionsData();
  }, [symbol]);

  const getGammaColor = (type: string) => {
    return type === 'support' ? 'text-green-400' : 'text-red-400';
  };

  const getSentimentColor = (sentiment: string) => {
    return sentiment === 'bullish' ? 'text-green-400' : 'text-red-400';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Target className="h-5 w-5" />
          <span>Options Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-6 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">IV Rank</div>
                <div className="text-lg font-bold text-white">{optionsData.impliedVolatility}%</div>
                <Badge variant="outline" className="mt-1 border-yellow-400 text-yellow-400">
                  Elevated
                </Badge>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">P/C Ratio</div>
                <div className="text-lg font-bold text-white">{optionsData.putCallRatio}</div>
                <div className="text-xs text-green-400">Bullish</div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">Max Pain</div>
                <div className="text-lg font-bold text-white">${optionsData.maxPain}</div>
                <div className="text-xs text-slate-400">Target</div>
              </div>
            </div>

            {/* Gamma Exposure Levels */}
            <div>
              <h4 className="text-white font-medium mb-3 flex items-center">
                <Zap className="h-4 w-4 mr-2" />
                Gamma Exposure Levels
              </h4>
              <div className="space-y-2">
                {optionsData.gamma.levels.map((level: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-white font-medium">${level.strike}</span>
                      <Badge 
                        variant="outline" 
                        className={`${getGammaColor(level.type)} border-current`}
                      >
                        {level.type}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-300">
                      {(level.gamma / 1000000).toFixed(1)}M γ
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Options Flow */}
            <div>
              <h4 className="text-white font-medium mb-3 flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                Recent Options Flow
              </h4>
              <div className="space-y-2">
                {optionsData.flow.map((flow: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/30 rounded text-sm">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="border-purple-400 text-purple-400">
                        {flow.type.toUpperCase()}
                      </Badge>
                      <span className="text-white">${flow.strike}</span>
                      <span className="text-slate-400">{flow.volume} vol</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={getSentimentColor(flow.sentiment)}>
                        {flow.sentiment}
                      </span>
                      <span className="text-slate-500">{flow.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Options Summary</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Market Bias:</span>
                  <Badge 
                    variant="outline" 
                    className={`${
                      optionsData.analysis.bias === 'bullish' 
                        ? 'border-green-400 text-green-400' 
                        : 'border-red-400 text-red-400'
                    }`}
                  >
                    {optionsData.analysis.bias}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Next Resistance:</span>
                  <span className="text-red-400">${optionsData.analysis.nextResistance}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
