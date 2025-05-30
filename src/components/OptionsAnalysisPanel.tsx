
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, Zap, Shield, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('options', true);
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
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
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-6 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading options data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData ? (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">IV</div>
                <div className="text-lg font-bold text-white">
                  {optionsData.impliedVolatility ? 
                    `${(optionsData.impliedVolatility * 100).toFixed(1)}%` : 
                    'N/A'}
                </div>
                <Badge variant="outline" className="mt-1 border-yellow-400 text-yellow-400">
                  {optionsData.impliedVolatility > 0.3 ? 'High' : optionsData.impliedVolatility > 0.2 ? 'Elevated' : 'Normal'}
                </Badge>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">P/C Ratio</div>
                <div className="text-lg font-bold text-white">
                  {optionsData.putCallRatio ? optionsData.putCallRatio.toFixed(2) : 'N/A'}
                </div>
                <div className="text-xs text-green-400">
                  {optionsData.putCallRatio < 0.7 ? 'Bullish' : optionsData.putCallRatio > 1.2 ? 'Bearish' : 'Neutral'}
                </div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">Current Price</div>
                <div className="text-lg font-bold text-white">
                  ${optionsData.currentPrice ? optionsData.currentPrice.toFixed(2) : 'N/A'}
                </div>
                <div className="text-xs text-slate-400">Live</div>
              </div>
            </div>

            {/* Volume Analysis */}
            {optionsData.volumeAnalysis && (
              <div>
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  Volume Analysis
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-700/30 rounded-lg">
                    <div className="text-sm text-slate-400">Total Volume</div>
                    <div className="text-white font-medium">
                      {optionsData.volumeAnalysis.totalVolume ? 
                        optionsData.volumeAnalysis.totalVolume.toLocaleString() : 
                        'N/A'}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-700/30 rounded-lg">
                    <div className="text-sm text-slate-400">Call/Put Split</div>
                    <div className="text-white font-medium">
                      {optionsData.volumeAnalysis.callVolume && optionsData.volumeAnalysis.putVolume ?
                        `${Math.round((optionsData.volumeAnalysis.callVolume / (optionsData.volumeAnalysis.callVolume + optionsData.volumeAnalysis.putVolume)) * 100)}% Calls` :
                        'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Strike Analysis */}
            {optionsData.strikeAnalysis && (
              <div>
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Shield className="h-4 w-4 mr-2" />
                  Key Levels
                </h4>
                <div className="space-y-2">
                  {optionsData.strikeAnalysis.maxPain && (
                    <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                      <span className="text-slate-400">Max Pain</span>
                      <span className="text-white font-medium">${optionsData.strikeAnalysis.maxPain.toFixed(2)}</span>
                    </div>
                  )}
                  {optionsData.strikeAnalysis.supportLevel && (
                    <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                      <span className="text-slate-400">Support Level</span>
                      <span className="text-green-400 font-medium">${optionsData.strikeAnalysis.supportLevel.toFixed(2)}</span>
                    </div>
                  )}
                  {optionsData.strikeAnalysis.resistanceLevel && (
                    <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                      <span className="text-slate-400">Resistance Level</span>
                      <span className="text-red-400 font-medium">${optionsData.strikeAnalysis.resistanceLevel.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Options Summary</h4>
              <p className="text-sm text-slate-300">
                {optionsData.summary || 'Options analysis based on current market data showing live implied volatility and put/call ratios.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options analysis data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
