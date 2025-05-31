
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Brain, Target, TrendingUp, AlertTriangle, RefreshCw } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface PredictionPanelProps {
  symbol: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ symbol }) => {
  const { predictionData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('prediction', true);
  };

  const formatConfidence = (confidence: number) => {
    return Math.round(confidence * 100);
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>AI Predictions</span>
            <Badge variant="outline" className="border-purple-400 text-purple-400">
              Trend Analysis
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
        {predictionData?.dataSources && (
          <DataSourceLabel 
            source={predictionData.dataSources.price}
            status={predictionData.dataSources.status}
            timestamp={predictionData.timestamp}
          />
        )}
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
              />
            )}
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : predictionData ? (
          <div className="space-y-6">
            {/* Main Predictions */}
            {predictionData.predictions && (
              <div className="space-y-4">
                <h4 className="text-white font-medium">Price Predictions</h4>
                
                {/* Next Day */}
                {predictionData.predictions.nextDay && (
                  <div className="p-4 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <h5 className="text-white font-medium">Next Day</h5>
                        <Badge variant="outline" className="border-blue-400 text-blue-400">
                          Short-term
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold">
                          ${predictionData.predictions.nextDay.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-400">Target</div>
                      </div>
                    </div>
                    
                    {predictionData.confidence && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-slate-400">Confidence</span>
                          <span className="text-white">{formatConfidence(predictionData.confidence)}%</span>
                        </div>
                        <Progress value={formatConfidence(predictionData.confidence)} className="h-2" />
                      </div>
                    )}
                  </div>
                )}

                {/* Next Week */}
                {predictionData.predictions.nextWeek && (
                  <div className="p-4 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <h5 className="text-white font-medium">Next Week</h5>
                        <Badge variant="outline" className="border-yellow-400 text-yellow-400">
                          Medium-term
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold">
                          ${predictionData.predictions.nextWeek.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-400">Target</div>
                      </div>
                    </div>
                    
                    {predictionData.confidence && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-slate-400">Confidence</span>
                          <span className="text-white">{Math.max(formatConfidence(predictionData.confidence) - 10, 0)}%</span>
                        </div>
                        <Progress value={Math.max(formatConfidence(predictionData.confidence) - 10, 0)} className="h-2" />
                      </div>
                    )}
                  </div>
                )}

                {/* Next Month */}
                {predictionData.predictions.nextMonth && (
                  <div className="p-4 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <h5 className="text-white font-medium">Next Month</h5>
                        <Badge variant="outline" className="border-purple-400 text-purple-400">
                          Long-term
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold">
                          ${predictionData.predictions.nextMonth.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-400">Target</div>
                      </div>
                    </div>
                    
                    {predictionData.confidence && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-slate-400">Confidence</span>
                          <span className="text-white">{Math.max(formatConfidence(predictionData.confidence) - 20, 0)}%</span>
                        </div>
                        <Progress value={Math.max(formatConfidence(predictionData.confidence) - 20, 0)} className="h-2" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Feature Importance */}
            {predictionData.featureImportance && (
              <div>
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Model Features
                </h4>
                <div className="space-y-2">
                  {Object.entries(predictionData.featureImportance).map(([feature, importance]: [string, any]) => (
                    <div key={feature} className="flex items-center justify-between p-2 bg-slate-700/20 rounded">
                      <span className="text-slate-300 text-sm capitalize">{feature}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-slate-600 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                            style={{ width: `${importance * 100}%` }}
                          />
                        </div>
                        <span className="text-sm text-slate-400 w-8">
                          {Math.round(importance * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Models Used */}
            {predictionData.models && predictionData.models.length > 0 && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Models Used</h4>
                <div className="flex flex-wrap gap-2">
                  {predictionData.models.map((model: string, index: number) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {model}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {predictionData.summary}
              </p>
              {predictionData.dataSources?.dataPoints && (
                <p className="text-xs text-slate-400 mt-2">
                  Based on {predictionData.dataSources.dataPoints} historical data points
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No prediction data available</p>
            <p className="text-sm">Click refresh to load predictions</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
