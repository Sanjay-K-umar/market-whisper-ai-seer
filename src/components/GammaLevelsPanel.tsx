
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, AlertTriangle, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface GammaLevelsPanelProps {
  symbol: string;
}

export const GammaLevelsPanel: React.FC<GammaLevelsPanelProps> = ({ symbol }) => {
  const { gammaData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('gamma', true);
  };

  const getGammaIntensity = (level: number) => {
    if (level > 0.8) return { color: 'text-red-400', label: 'Extreme' };
    if (level > 0.6) return { color: 'text-orange-400', label: 'High' };
    if (level > 0.4) return { color: 'text-yellow-400', label: 'Moderate' };
    return { color: 'text-green-400', label: 'Low' };
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>Gamma Levels</span>
            <Badge variant="outline" className="border-purple-400 text-purple-400">
              Options Flow
            </Badge>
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
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-8 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading gamma data</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : gammaData ? (
          <div className="space-y-6">
            {/* Gamma Exposure */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Net Gamma</div>
                <div className="text-lg font-bold text-white">
                  ${gammaData.netGamma?.toFixed(2) || 'N/A'}B
                </div>
                <div className="flex items-center text-xs">
                  {gammaData.netGamma > 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1 text-green-400" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1 text-red-400" />
                  )}
                  <span className={gammaData.netGamma > 0 ? 'text-green-400' : 'text-red-400'}>
                    {gammaData.netGamma > 0 ? 'Positive' : 'Negative'}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Gamma Squeeze Risk</div>
                <div className="text-lg font-bold text-white">
                  {gammaData.squeezeRisk ? `${(gammaData.squeezeRisk * 100).toFixed(0)}%` : 'N/A'}
                </div>
                <Badge 
                  variant="outline" 
                  className={`mt-1 ${getGammaIntensity(gammaData.squeezeRisk || 0).color} border-current`}
                >
                  {getGammaIntensity(gammaData.squeezeRisk || 0).label}
                </Badge>
              </div>
            </div>

            {/* Key Gamma Levels */}
            {gammaData.gammaLevels && (
              <div>
                <h4 className="text-white font-medium mb-3">Key Gamma Levels</h4>
                <div className="space-y-2">
                  {gammaData.gammaLevels.map((level: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                      <div className="flex items-center space-x-3">
                        <span className="text-white font-medium">${level.strike}</span>
                        <Badge variant="secondary" className="text-xs">
                          {level.type}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-300">{level.gamma?.toFixed(3)}</div>
                        <div className="text-xs text-slate-400">Gamma</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Market Impact */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Market Impact Analysis</h4>
              <p className="text-sm text-slate-300">
                {gammaData.impact || `Current gamma exposure suggests ${gammaData.netGamma > 0 ? 'reduced volatility due to dealers hedging' : 'increased volatility as dealers sell into weakness'}.`}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No gamma data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
