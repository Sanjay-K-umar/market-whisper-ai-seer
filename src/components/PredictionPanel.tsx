
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, TrendingUp, TrendingDown, Target, RefreshCw, AlertTriangle, Plus } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface PredictionPanelProps {
  symbol: string;
}

interface ManualPredictionData {
  currentPrice: number;
  technicalBias: string;
  volumeProfile: string;
  optionsFlow: string;
  catalysts: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ symbol }) => {
  const { predictionData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualData, setManualData] = useState<ManualPredictionData>({
    currentPrice: 8.0,
    technicalBias: 'neutral',
    volumeProfile: 'normal',
    optionsFlow: 'balanced',
    catalysts: 'none'
  });
  const [aiPrediction, setAiPrediction] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${safeString(value.type)}: ${safeString(value.name)} (${safeString(value.strength)})`;
      }
      if (value && value.value !== undefined) {
        return safeString(value.value);
      }
      if (value && value.signal) {
        return safeString(value.signal);
      }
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

  const generateAIPrediction = async () => {
    setAnalyzing(true);
    
    const prediction = createAdvancedPrediction(manualData);
    
    setTimeout(() => {
      setAiPrediction(prediction);
      setAnalyzing(false);
    }, 2000);
  };

  const createAdvancedPrediction = (data: ManualPredictionData) => {
    const scenarios = [];
    const currentPrice = data.currentPrice;
    
    // Short-term prediction (1-3 days)
    scenarios.push({
      timeframe: '1-3 Days',
      direction: data.technicalBias === 'bullish' ? 'Bullish' : data.technicalBias === 'bearish' ? 'Bearish' : 'Sideways',
      targetPrice: currentPrice * (data.technicalBias === 'bullish' ? 1.03 : data.technicalBias === 'bearish' ? 0.97 : 1.01),
      probability: 65,
      reasoning: `Technical bias is ${data.technicalBias} with ${data.volumeProfile} volume profile supporting near-term movement`
    });

    // Weekly prediction (1 week)
    const weeklyMultiplier = data.optionsFlow === 'bullish' ? 1.08 : data.optionsFlow === 'bearish' ? 0.92 : 1.03;
    scenarios.push({
      timeframe: '1 Week',
      direction: weeklyMultiplier > 1.03 ? 'Bullish' : weeklyMultiplier < 0.97 ? 'Bearish' : 'Neutral',
      targetPrice: currentPrice * weeklyMultiplier,
      probability: 55,
      reasoning: `Options flow shows ${data.optionsFlow} positioning with gamma exposure potentially driving movement`
    });

    // Monthly prediction (1 month)
    const monthlyMultiplier = data.catalysts !== 'none' ? 1.15 : 1.05;
    scenarios.push({
      timeframe: '1 Month',
      direction: 'Bullish',
      targetPrice: currentPrice * monthlyMultiplier,
      probability: data.catalysts !== 'none' ? 70 : 45,
      reasoning: data.catalysts !== 'none' ? 
        `Upcoming catalysts (${data.catalysts}) could drive significant price movement` :
        'Limited catalysts suggest range-bound movement with slight upward bias'
    });

    // Determine overall direction
    const bullishScenarios = scenarios.filter(s => s.direction === 'Bullish').length;
    const bearishScenarios = scenarios.filter(s => s.direction === 'Bearish').length;
    
    let overallDirection = 'Neutral';
    let confidence = 50;
    
    if (bullishScenarios > bearishScenarios) {
      overallDirection = 'Bullish';
      confidence = 60 + (bullishScenarios * 10);
    } else if (bearishScenarios > bullishScenarios) {
      overallDirection = 'Bearish';
      confidence = 60 + (bearishScenarios * 10);
    }

    return {
      overallDirection,
      confidence,
      targetPrice: scenarios[scenarios.length - 1].targetPrice,
      scenarios,
      keyDates: getKeyDates(),
      modelBasis: `Technical analysis, options flow (${data.optionsFlow}), volume profile (${data.volumeProfile}), and catalyst analysis`
    };
  };

  const getKeyDates = () => {
    const dates = [];
    const today = new Date();
    
    // Add next 4 weekly expirations
    for (let i = 1; i <= 4; i++) {
      const friday = new Date(today);
      friday.setDate(today.getDate() + (7 * i) - today.getDay() + 5);
      dates.push({
        date: friday.toLocaleDateString(),
        event: `Weekly OPEX ${i}`,
        significance: i === 1 ? 'High' : i === 2 ? 'Medium' : 'Low'
      });
    }
    
    return dates;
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

  const displayData = aiPrediction || predictionData;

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
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowManualInput(!showManualInput)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Manual Input
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {showManualInput && (
          <div className="mb-6 p-4 bg-slate-700/30 rounded-lg space-y-4">
            <h4 className="text-white font-medium">Manual Analysis Input</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">Current Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={manualData.currentPrice}
                  onChange={(e) => setManualData(prev => ({...prev, currentPrice: parseFloat(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
              <div>
                <Label className="text-slate-300">Technical Bias</Label>
                <select
                  value={manualData.technicalBias}
                  onChange={(e) => setManualData(prev => ({...prev, technicalBias: e.target.value}))}
                  className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2"
                >
                  <option value="bullish">Bullish</option>
                  <option value="bearish">Bearish</option>
                  <option value="neutral">Neutral</option>
                </select>
              </div>
              <div>
                <Label className="text-slate-300">Volume Profile</Label>
                <select
                  value={manualData.volumeProfile}
                  onChange={(e) => setManualData(prev => ({...prev, volumeProfile: e.target.value}))}
                  className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2"
                >
                  <option value="high">High Volume</option>
                  <option value="normal">Normal Volume</option>
                  <option value="low">Low Volume</option>
                </select>
              </div>
              <div>
                <Label className="text-slate-300">Options Flow</Label>
                <select
                  value={manualData.optionsFlow}
                  onChange={(e) => setManualData(prev => ({...prev, optionsFlow: e.target.value}))}
                  className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2"
                >
                  <option value="bullish">Bullish Flow</option>
                  <option value="bearish">Bearish Flow</option>
                  <option value="balanced">Balanced</option>
                </select>
              </div>
            </div>

            <div>
              <Label className="text-slate-300">Upcoming Catalysts</Label>
              <Input
                value={manualData.catalysts}
                onChange={(e) => setManualData(prev => ({...prev, catalysts: e.target.value}))}
                placeholder="e.g., earnings, FDA approval, product launch"
                className="bg-slate-800 border-slate-600"
              />
            </div>

            <Button 
              onClick={generateAIPrediction} 
              disabled={analyzing}
              className="w-full"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating Predictions...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Generate AI Predictions
                </>
              )}
            </Button>
          </div>
        )}

        {loading || analyzing ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-2 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error && !aiPrediction ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading prediction data</p>
            <p className="text-sm text-slate-500">Try manual input above to generate predictions</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : displayData ? (
          <div className="space-y-6">
            {/* Overall Prediction */}
            {displayData.overallDirection && (
              <div className="p-4 bg-gradient-to-r from-slate-700/50 to-slate-600/30 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-purple-400" />
                    <span className="text-white font-bold">Overall Prediction</span>
                  </div>
                  <div className={`flex items-center space-x-2 ${getDirectionColor(displayData.overallDirection)}`}>
                    {getDirectionIcon(displayData.overallDirection)}
                    <span className="font-bold">{safeString(displayData.overallDirection)}</span>
                  </div>
                </div>
                
                {displayData.confidence && (
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">Model Confidence</span>
                      <span className="text-white">{formatPercentage(displayData.confidence)}</span>
                    </div>
                    <Progress value={safeNumber(displayData.confidence)} className="h-2" />
                  </div>
                )}
                
                {displayData.targetPrice && (
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Price Target</div>
                    <div className="text-2xl font-bold text-white">
                      {formatPrice(displayData.targetPrice)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Prediction Scenarios */}
            {displayData.scenarios && Array.isArray(displayData.scenarios) && displayData.scenarios.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Price Scenarios</h4>
                <div className="space-y-3">
                  {displayData.scenarios.map((scenario: any, index: number) => 
                    renderScenario(scenario, index)
                  )}
                </div>
              </div>
            )}

            {/* Key Dates */}
            {displayData.keyDates && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Key Dates to Monitor</h4>
                <div className="space-y-2">
                  {displayData.keyDates.map((date: any, index: number) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="text-slate-300">{date.date}</span>
                      <div className="text-right">
                        <div className="text-white font-medium">{date.event}</div>
                        <div className="text-slate-400">{date.significance} impact expected</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Model Information */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Model Information</h4>
              <div className="text-sm text-slate-300 space-y-1">
                <p>Predictions based on: {safeString(displayData.modelBasis) || 'Technical indicators, volume analysis, and market sentiment'}</p>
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
            <p className="text-sm">Use manual input above to generate AI predictions</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
