
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Brain, TrendingUp, TrendingDown, Calendar, RefreshCw, AlertTriangle, Target } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface PredictionPanelProps {
  symbol: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ symbol }) => {
  const { predictionData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('prediction', true);
  };

  const formatPrice = (price: number | undefined) => {
    if (!price || isNaN(price)) return 'N/A';
    return `$${price.toFixed(2)}`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return 'text-green-400';
    if (confidence >= 0.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.7) return 'border-green-400 text-green-400 bg-green-400/10';
    if (confidence >= 0.5) return 'border-yellow-400 text-yellow-400 bg-yellow-400/10';
    return 'border-red-400 text-red-400 bg-red-400/10';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>AI Predictions</span>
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
        {predictionData?.dataSources && (
          <DataSourceLabel 
            source={predictionData.dataSources.price}
            status={predictionData.dataSources.status}
            timestamp={predictionData.timestamp}
            lastUpdated={predictionData.dataSources.lastUpdated}
          />
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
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
            <p className="text-red-400">Error loading prediction data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : predictionData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{predictionData.error}</p>
            {predictionData.dataSources && (
              <DataSourceLabel 
                source={predictionData.dataSources.price}
                status={predictionData.dataSources.status}
                className="justify-center mt-4"
                lastUpdated={predictionData.dataSources.lastUpdated}
              />
            )}
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : predictionData?.predictions ? (
          <div className="space-y-6">
            {/* Overall Confidence */}
            <div className="text-center p-3 bg-slate-700/50 rounded-lg">
              <div className="text-sm text-slate-400">Prediction Confidence</div>
              <div className={`text-2xl font-bold ${getConfidenceColor(predictionData.confidence)}`}>
                {(predictionData.confidence * 100).toFixed(0)}%
              </div>
              <Badge variant="outline" className={getConfidenceBadge(predictionData.confidence)}>
                {predictionData.confidence >= 0.7 ? 'High Confidence' : 
                 predictionData.confidence >= 0.5 ? 'Medium Confidence' : 'Low Confidence'}
              </Badge>
            </div>

            {/* Price Predictions */}
            <div className="space-y-3">
              <h4 className="text-white font-medium mb-3 flex items-center">
                <Target className="h-4 w-4 mr-2" />
                Price Targets
              </h4>
              
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-blue-400" />
                    <span className="text-white font-medium">Next Day</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">
                      {formatPrice(predictionData.predictions.nextDay)}
                    </div>
                    <div className="text-xs text-slate-400">24h target</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-green-400" />
                    <span className="text-white font-medium">Next Week</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">
                      {formatPrice(predictionData.predictions.nextWeek)}
                    </div>
                    <div className="text-xs text-slate-400">7-day target</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-purple-400" />
                    <span className="text-white font-medium">Next Month</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">
                      {formatPrice(predictionData.predictions.nextMonth)}
                    </div>
                    <div className="text-xs text-slate-400">30-day target</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Importance */}
            {predictionData.featureImportance && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Model Input Factors</h4>
                <div className="space-y-2">
                  {Object.entries(predictionData.featureImportance).map(([feature, importance]: [string, any]) => (
                    <div key={feature} className="flex items-center justify-between">
                      <span className="text-slate-300 capitalize text-sm">{feature}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-slate-600 rounded-full h-2">
                          <div 
                            className="bg-blue-400 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${importance * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-400 w-8">
                          {(importance * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Volatility Info */}
            {predictionData.volatility && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium text-sm">Price Volatility</span>
                  <Badge 
                    variant="outline" 
                    className={predictionData.volatility > 0.03 ? 'border-red-400 text-red-400' : 
                              predictionData.volatility > 0.02 ? 'border-yellow-400 text-yellow-400' : 
                              'border-green-400 text-green-400'}
                  >
                    {(predictionData.volatility * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className="text-xs text-slate-400">
                  {predictionData.volatility > 0.03 ? 'High volatility - predictions less reliable' : 
                   predictionData.volatility > 0.02 ? 'Moderate volatility' : 
                   'Low volatility - more stable predictions'}
                </div>
              </div>
            )}

            {/* Models Used */}
            {predictionData.models && predictionData.models.length > 0 && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Analysis Methods</h4>
                <div className="flex flex-wrap gap-2">
                  {predictionData.models.map((model: string, index: number) => (
                    <Badge key={index} variant="outline" className="border-slate-500 text-slate-300">
                      {model}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            {predictionData.summary && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">AI Summary</h4>
                <p className="text-sm text-slate-300">{predictionData.summary}</p>
                {predictionData.dataSources?.dataPoints && (
                  <div className="text-xs text-slate-400 mt-2">
                    Based on {predictionData.dataSources.dataPoints} data points from {predictionData.dataSources.price}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No prediction data available</p>
            <p className="text-sm">Click refresh to load AI predictions</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
