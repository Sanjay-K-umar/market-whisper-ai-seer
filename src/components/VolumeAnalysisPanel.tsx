
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, ArrowUp, ArrowDown } from 'lucide-react';

interface VolumeAnalysisPanelProps {
  symbol: string;
}

export const VolumeAnalysisPanel: React.FC<VolumeAnalysisPanelProps> = ({ symbol }) => {
  const [volumeData, setVolumeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVolumeData = async () => {
      setLoading(true);
      // Mock data for now - replace with actual API calls
      setTimeout(() => {
        setVolumeData({
          currentVolume: 48500000,
          avgVolume: 32100000,
          volumeRatio: 1.51,
          volumeProfile: [
            { price: 190, volume: 2500000, percentage: 15 },
            { price: 188, volume: 4200000, percentage: 25 },
            { price: 185, volume: 6800000, percentage: 40 },
            { price: 182, volume: 3100000, percentage: 18 },
            { price: 180, volume: 800000, percentage: 5 }
          ],
          analysis: {
            trend: 'bullish',
            strength: 'high',
            accumulation: true,
            breakout: false
          }
        });
        setLoading(false);
      }, 1000);
    };

    fetchVolumeData();
  }, [symbol]);

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    return `${(volume / 1000).toFixed(0)}K`;
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <BarChart3 className="h-5 w-5" />
          <span>Volume Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-8 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Volume Overview */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Current Volume</div>
                <div className="text-lg font-bold text-white">
                  {formatVolume(volumeData.currentVolume)}
                </div>
                <div className="flex items-center text-xs text-green-400">
                  <ArrowUp className="h-3 w-3 mr-1" />
                  {((volumeData.volumeRatio - 1) * 100).toFixed(0)}% vs Avg
                </div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Avg Volume (30d)</div>
                <div className="text-lg font-bold text-white">
                  {formatVolume(volumeData.avgVolume)}
                </div>
                <Badge 
                  variant="outline" 
                  className={`mt-1 ${
                    volumeData.analysis.strength === 'high' 
                      ? 'border-green-400 text-green-400' 
                      : 'border-yellow-400 text-yellow-400'
                  }`}
                >
                  {volumeData.analysis.strength} strength
                </Badge>
              </div>
            </div>

            {/* Volume Profile */}
            <div>
              <h4 className="text-white font-medium mb-3">Volume by Price</h4>
              <div className="space-y-2">
                {volumeData.volumeProfile.map((level: any, index: number) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="text-sm text-slate-300 w-12">${level.price}</div>
                    <div className="flex-1 bg-slate-700 rounded-full h-6 relative overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                        style={{ width: `${level.percentage}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-medium">
                        {formatVolume(level.volume)}
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 w-8">{level.percentage}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Volume Analysis</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Trend:</span>
                  <Badge 
                    variant="outline" 
                    className={`${
                      volumeData.analysis.trend === 'bullish' 
                        ? 'border-green-400 text-green-400' 
                        : 'border-red-400 text-red-400'
                    }`}
                  >
                    {volumeData.analysis.trend}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Accumulation:</span>
                  <span className={volumeData.analysis.accumulation ? 'text-green-400' : 'text-red-400'}>
                    {volumeData.analysis.accumulation ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
