
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Target, TrendingUp, TrendingDown, AlertTriangle, RefreshCw, Zap } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TradingRecommendationPanelProps {
  symbol: string;
}

export const TradingRecommendationPanel: React.FC<TradingRecommendationPanelProps> = ({ symbol }) => {
  const { tradingData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('trading', true);
  };

  const getActionColor = (action: string) => {
    switch (action?.toLowerCase()) {
      case 'buy call': return 'text-green-400 border-green-400';
      case 'buy put': return 'text-red-400 border-red-400';
      case 'sell call': return 'text-orange-400 border-orange-400';
      case 'sell put': return 'text-blue-400 border-blue-400';
      default: return 'text-yellow-400 border-yellow-400';
    }
  };

  const formatConfidence = (confidence: number) => {
    return Math.round(confidence * 100);
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Trading Recommendations</span>
            <Badge variant="outline" className="border-green-400 text-green-400">
              AI Powered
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
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-2 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading trading data</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : tradingData ? (
          <div className="space-y-6">
            {/* Primary Recommendation */}
            {tradingData.primaryRecommendation && (
              <div className="p-4 bg-gradient-to-r from-slate-700/50 to-slate-600/30 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    <h4 className="text-white font-bold">Primary Strategy</h4>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={getActionColor(tradingData.primaryRecommendation.action)}
                  >
                    {tradingData.primaryRecommendation.action}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Strike Price</div>
                    <div className="text-lg font-bold text-white">
                      ${tradingData.primaryRecommendation.strikePrice}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Expiration</div>
                    <div className="text-lg font-bold text-white">
                      {tradingData.primaryRecommendation.expiration}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Premium</div>
                    <div className="text-lg font-bold text-white">
                      ${tradingData.primaryRecommendation.premium?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-400">Confidence Level</span>
                    <span className="text-white">{formatConfidence(tradingData.primaryRecommendation.confidence)}%</span>
                  </div>
                  <Progress value={formatConfidence(tradingData.primaryRecommendation.confidence)} className="h-2" />
                </div>

                <p className="text-sm text-slate-300">
                  {tradingData.primaryRecommendation.reasoning}
                </p>
              </div>
            )}

            {/* Alternative Strategies */}
            {tradingData.alternatives && tradingData.alternatives.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3">Alternative Strategies</h4>
                <div className="space-y-3">
                  {tradingData.alternatives.slice(0, 3).map((alt: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className={getActionColor(alt.action)}>
                            {alt.action}
                          </Badge>
                          <span className="text-white font-medium">
                            ${alt.strikePrice} - {alt.expiration}
                          </span>
                        </div>
                        <span className="text-sm text-slate-400">
                          {formatConfidence(alt.confidence)}% confidence
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{alt.reasoning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Analysis */}
            {tradingData.riskAnalysis && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Risk Assessment
                </h4>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-sm text-slate-400">Max Risk</div>
                    <div className="text-white font-medium">
                      ${tradingData.riskAnalysis.maxRisk?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Max Reward</div>
                    <div className="text-white font-medium">
                      ${tradingData.riskAnalysis.maxReward?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-300">
                  {tradingData.riskAnalysis.summary}
                </p>
              </div>
            )}

            {/* Market Conditions */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Market Context</h4>
              <p className="text-sm text-slate-300">
                {tradingData.marketContext || 'Recommendations based on current technical analysis, options flow, and catalyst timing.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No trading recommendations available</p>
            <p className="text-sm">Click refresh to load strategies</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
