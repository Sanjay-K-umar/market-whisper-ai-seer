
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Brain, TrendingUp, TrendingDown, Target, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface PredictionPanelProps {
  symbol: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ symbol }) => {
  const { predictionData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  // Enhanced safe string conversion that handles all object types
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      // Handle specific object patterns that might cause rendering issues
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${safeString(value.type)}: ${safeString(value.name)} (${safeString(value.strength)})`;
      }
      if (value && value.value !== undefined) {
        return safeString(value.value);
      }
      if (value && value.signal) {
        return safeString(value.signal);
      }
      // For any other object, safely stringify it
      try {
        return JSON.stringify(value);
      } catch {
        return '[Object]';
      }
    }
    return String(value);
  };

  const safeNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  const handleRefresh = () => {
    fetchAnalysis('prediction', true);
  };

  const formatPrice = (price: any) => {
    const numPrice = safeNumber(price);
    return `$${numPrice.toFixed(2)}`;
  };

  const formatPercentage = (value: any) => {
    const num = safeNumber(value);
    return `${num.toFixed(1)}%`;
  };

  const getDirectionColor = (direction: any) => {
    const directionStr = safeString(direction).toLowerCase();
    if (directionStr.includes('up') || directionStr.includes('bullish')) return 'text-green-400';
    if (directionStr.includes('down') || directionStr.includes('bearish')) return 'text-red-400';
    return 'text-yellow-400';
  };

  const getDirectionIcon = (direction: any) => {
    const directionStr = safeString(direction).toLowerCase();
    if (directionStr.includes('up') || directionStr.includes('bullish')) return <TrendingUp className="h-4 w-4" />;
    if (directionStr.includes('down') || directionStr.includes('bearish')) return <TrendingDown className="h-4 w-4" />;
    return <Target className="h-4 w-4" />;
  };

  // Safe rendering for prediction scenarios that might be objects
  const renderScenario = (scenario: any, index: number) => {
    const timeframe = safeString(scenario?.timeframe || 'Unknown');
    const direction = safeString(scenario?.direction || 'Neutral');
    const targetPrice = formatPrice(scenario?.targetPrice || 0);
    const probability = formatPercentage(scenario?.probability || 0);
    const reasoning = safeString(scenario?.reasoning || 'No reasoning available');
    
    return (
      <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-slate-300">
              {timeframe}
            </Badge>
            <div className={`flex items-center space-x-1 ${getDirectionColor(direction)}`}>
              {getDirectionIcon(direction)}
              <span className="font-medium">{direction}</span>
            </div>
          </div>
          <span className="text-white font-bold">{targetPrice}</span>
        </div>
        <div className="mb-2">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-400">Probability</span>
            <span className="text-white">{probability}</span>
          </div>
          <Progress value={safeNumber(scenario?.probability || 0)} className="h-2" />
        </div>
        <p className="text-sm text-slate-300">{reasoning}</p>
      </div>
    );
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>AI Predictions</span>
            <Badge variant="outline" className="border-purple-400 text-purple-400">
              ML Powered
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
            <p className="text-red-400">Error loading prediction data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : predictionData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{safeString(predictionData.error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : predictionData ? (
          <div className="space-y-6">
            {/* Overall Prediction */}
            {predictionData.overallDirection && (
              <div className="p-4 bg-gradient-to-r from-slate-700/50 to-slate-600/30 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-purple-400" />
                    <span className="text-white font-bold">Overall Prediction</span>
                  </div>
                  <div className={`flex items-center space-x-2 ${getDirectionColor(predictionData.overallDirection)}`}>
                    {getDirectionIcon(predictionData.overallDirection)}
                    <span className="font-bold">{safeString(predictionData.overallDirection)}</span>
                  </div>
                </div>
                
                {predictionData.confidence && (
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">Model Confidence</span>
                      <span className="text-white">{formatPercentage(predictionData.confidence)}</span>
                    </div>
                    <Progress value={safeNumber(predictionData.confidence)} className="h-2" />
                  </div>
                )}
                
                {predictionData.targetPrice && (
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Price Target</div>
                    <div className="text-2xl font-bold text-white">
                      {formatPrice(predictionData.targetPrice)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Prediction Scenarios */}
            {predictionData.scenarios && Array.isArray(predictionData.scenarios) && predictionData.scenarios.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Price Scenarios</h4>
                <div className="space-y-3">
                  {predictionData.scenarios.map((scenario: any, index: number) => 
                    renderScenario(scenario, index)
                  )}
                </div>
              </div>
            )}

            {/* Model Information */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Model Information</h4>
              <div className="text-sm text-slate-300 space-y-1">
                <p>Predictions based on: {safeString(predictionData.modelBasis) || 'Technical indicators, volume analysis, and market sentiment'}</p>
                <p className="text-xs text-slate-400">
                  Last updated: {new Date().toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No prediction data available</p>
            <p className="text-sm">Click refresh to generate AI predictions</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
