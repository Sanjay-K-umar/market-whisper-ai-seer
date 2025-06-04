
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, TrendingUp, TrendingDown, Target, AlertTriangle, Clock, DollarSign, BarChart3 } from 'lucide-react';
import { realTimeChartAnalysis } from '@/services/realTimeChartAnalysis';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AITradingAssistantProps {
  symbol: string;
}

interface TradingRecommendation {
  action: 'BUY' | 'SELL' | 'HOLD' | 'WAIT';
  confidence: number;
  timeframe: string;
  entryZone: { min: number; max: number };
  stopLoss: number;
  targets: number[];
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  reasoning: string[];
  keyLevels: {
    support: number[];
    resistance: number[];
  };
}

interface MarketCondition {
  trend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
  strength: number;
  volatility: 'LOW' | 'MEDIUM' | 'HIGH';
  momentum: 'INCREASING' | 'DECREASING' | 'STABLE';
}

export const AITradingAssistant: React.FC<AITradingAssistantProps> = ({ symbol }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [analyzing, setAnalyzing] = useState(false);
  const [recommendation, setRecommendation] = useState<TradingRecommendation | null>(null);
  const [marketCondition, setMarketCondition] = useState<MarketCondition | null>(null);
  const [multiTimeframeAnalysis, setMultiTimeframeAnalysis] = useState<any>(null);

  const timeframes = [
    { value: '5m', label: '5 Minutes' },
    { value: '15m', label: '15 Minutes' },
    { value: '1H', label: '1 Hour' },
    { value: '4H', label: '4 Hours' },
    { value: '1D', label: '1 Day' },
    { value: '1W', label: '1 Week' }
  ];

  const analyzeChart = async () => {
    if (!symbol) return;
    
    setAnalyzing(true);
    
    try {
      // Get real-time chart analysis
      const analysis = await realTimeChartAnalysis.getAnalysis(symbol, true);
      
      if (analysis) {
        // Generate AI trading recommendation
        const tradingRec = generateTradingRecommendation(analysis, selectedTimeframe);
        const marketCond = analyzeMarketCondition(analysis);
        const multiTF = generateMultiTimeframeAnalysis(analysis);
        
        setRecommendation(tradingRec);
        setMarketCondition(marketCond);
        setMultiTimeframeAnalysis(multiTF);
      }
    } catch (error) {
      console.error('Error analyzing chart:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const generateTradingRecommendation = (analysis: any, timeframe: string): TradingRecommendation => {
    const { currentPrice, rsi, macd, sma20, sma50, bollingerUpper, bollingerLower, support1, support2, resistance1, resistance2, volumeRatio, atr } = analysis;
    
    let action: 'BUY' | 'SELL' | 'HOLD' | 'WAIT' = 'HOLD';
    let confidence = 50;
    const reasoning: string[] = [];
    
    // Technical Analysis Logic
    const bullishSignals = [];
    const bearishSignals = [];
    
    // RSI Analysis
    if (rsi < 30) {
      bullishSignals.push('Oversold RSI');
      reasoning.push(`RSI at ${rsi.toFixed(1)} indicates oversold conditions`);
    } else if (rsi > 70) {
      bearishSignals.push('Overbought RSI');
      reasoning.push(`RSI at ${rsi.toFixed(1)} indicates overbought conditions`);
    }
    
    // Moving Average Analysis
    if (currentPrice > sma20 && sma20 > sma50) {
      bullishSignals.push('Price above MAs');
      reasoning.push('Price trading above moving averages with bullish alignment');
    } else if (currentPrice < sma20 && sma20 < sma50) {
      bearishSignals.push('Price below MAs');
      reasoning.push('Price trading below moving averages with bearish alignment');
    }
    
    // MACD Analysis
    if (macd > 0) {
      bullishSignals.push('Positive MACD');
      reasoning.push('MACD showing bullish momentum');
    } else {
      bearishSignals.push('Negative MACD');
      reasoning.push('MACD showing bearish momentum');
    }
    
    // Bollinger Bands Analysis
    if (currentPrice < bollingerLower) {
      bullishSignals.push('Below Bollinger Lower');
      reasoning.push('Price at lower Bollinger Band - potential bounce');
    } else if (currentPrice > bollingerUpper) {
      bearishSignals.push('Above Bollinger Upper');
      reasoning.push('Price at upper Bollinger Band - potential pullback');
    }
    
    // Volume Analysis
    if (volumeRatio > 1.5) {
      reasoning.push(`High volume (${volumeRatio.toFixed(1)}x avg) supporting the move`);
    }
    
    // Determine action and confidence
    if (bullishSignals.length > bearishSignals.length + 1) {
      action = 'BUY';
      confidence = Math.min(95, 60 + (bullishSignals.length * 10));
    } else if (bearishSignals.length > bullishSignals.length + 1) {
      action = 'SELL';
      confidence = Math.min(95, 60 + (bearishSignals.length * 10));
    } else if (rsi < 35 && currentPrice < sma20) {
      action = 'WAIT';
      reasoning.push('Mixed signals - wait for clearer direction');
    }
    
    // Calculate entry zone, stop loss, and targets
    const entryZone = {
      min: currentPrice * 0.98,
      max: currentPrice * 1.02
    };
    
    const stopLoss = action === 'BUY' ? 
      Math.max(support1 || currentPrice * 0.92, currentPrice * 0.94) :
      Math.min(resistance1 || currentPrice * 1.08, currentPrice * 1.06);
    
    const targets = action === 'BUY' ? 
      [currentPrice * 1.03, currentPrice * 1.06, currentPrice * 1.10] :
      [currentPrice * 0.97, currentPrice * 0.94, currentPrice * 0.90];
    
    // Risk assessment
    const risk = atr > currentPrice * 0.03 ? 'HIGH' : atr > currentPrice * 0.015 ? 'MEDIUM' : 'LOW';
    
    return {
      action,
      confidence,
      timeframe,
      entryZone,
      stopLoss,
      targets,
      risk,
      reasoning,
      keyLevels: {
        support: [support1, support2].filter(Boolean),
        resistance: [resistance1, resistance2].filter(Boolean)
      }
    };
  };

  const analyzeMarketCondition = (analysis: any): MarketCondition => {
    const { currentPrice, sma20, sma50, macd, rsi, atr } = analysis;
    
    let trend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' = 'SIDEWAYS';
    let strength = 50;
    let momentum: 'INCREASING' | 'DECREASING' | 'STABLE' = 'STABLE';
    
    // Trend Analysis
    if (currentPrice > sma20 && sma20 > sma50) {
      trend = 'BULLISH';
      strength = Math.min(90, 60 + Math.abs(((currentPrice - sma20) / sma20) * 100) * 10);
    } else if (currentPrice < sma20 && sma20 < sma50) {
      trend = 'BEARISH';
      strength = Math.min(90, 60 + Math.abs(((currentPrice - sma20) / sma20) * 100) * 10);
    }
    
    // Momentum Analysis
    if (macd > 0 && rsi > 50) {
      momentum = 'INCREASING';
    } else if (macd < 0 && rsi < 50) {
      momentum = 'DECREASING';
    }
    
    // Volatility Analysis
    const volatility = atr > currentPrice * 0.03 ? 'HIGH' : atr > currentPrice * 0.015 ? 'MEDIUM' : 'LOW';
    
    return { trend, strength, volatility, momentum };
  };

  const generateMultiTimeframeAnalysis = (analysis: any) => {
    const timeframes = ['5m', '15m', '1H', '4H', '1D', '1W'];
    
    return timeframes.map(tf => {
      const rec = generateTradingRecommendation(analysis, tf);
      return {
        timeframe: tf,
        action: rec.action,
        confidence: rec.confidence,
        trend: rec.action === 'BUY' ? 'BULLISH' : rec.action === 'SELL' ? 'BEARISH' : 'NEUTRAL'
      };
    });
  };

  useEffect(() => {
    if (symbol) {
      analyzeChart();
    }
  }, [symbol, selectedTimeframe]);

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BUY': return 'text-green-400';
      case 'SELL': return 'text-red-400';
      case 'HOLD': return 'text-yellow-400';
      case 'WAIT': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'BUY': return <TrendingUp className="h-4 w-4" />;
      case 'SELL': return <TrendingDown className="h-4 w-4" />;
      case 'HOLD': return <Target className="h-4 w-4" />;
      case 'WAIT': return <Clock className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-purple-400" />
            <span>AI Trading Assistant</span>
            <Badge variant="outline" className="border-purple-400 text-purple-400">
              Advanced ML
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-32 bg-slate-700 border-slate-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timeframes.map(tf => (
                  <SelectItem key={tf.value} value={tf.value}>
                    {tf.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={analyzeChart} 
              disabled={analyzing}
              size="sm"
              className="bg-purple-600 hover:bg-purple-700"
            >
              {analyzing ? 'Analyzing...' : 'Analyze'}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {analyzing ? (
          <div className="space-y-4">
            <div className="text-center py-8">
              <Brain className="h-12 w-12 mx-auto mb-4 text-purple-400 animate-pulse" />
              <p className="text-white">AI analyzing chart data...</p>
              <p className="text-sm text-slate-400">Processing technical indicators, patterns, and market conditions</p>
            </div>
          </div>
        ) : recommendation && marketCondition ? (
          <Tabs defaultValue="recommendation" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-700/50">
              <TabsTrigger value="recommendation">Recommendation</TabsTrigger>
              <TabsTrigger value="market">Market Condition</TabsTrigger>
              <TabsTrigger value="timeframes">Multi-Timeframe</TabsTrigger>
            </TabsList>

            <TabsContent value="recommendation" className="mt-6 space-y-6">
              {/* Main Recommendation */}
              <div className="p-4 bg-gradient-to-r from-slate-700/50 to-slate-600/30 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-4">
                  <div className={`flex items-center space-x-2 ${getActionColor(recommendation.action)}`}>
                    {getActionIcon(recommendation.action)}
                    <span className="text-xl font-bold">{recommendation.action}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-400">Confidence</div>
                    <div className="text-lg font-bold text-white">{recommendation.confidence}%</div>
                  </div>
                </div>
                <Progress value={recommendation.confidence} className="h-2 mb-4" />
                <div className="text-sm text-slate-400 mb-2">Risk Level: 
                  <span className={`ml-2 font-medium ${
                    recommendation.risk === 'LOW' ? 'text-green-400' : 
                    recommendation.risk === 'MEDIUM' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {recommendation.risk}
                  </span>
                </div>
              </div>

              {/* Trading Levels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <DollarSign className="h-4 w-4 mr-2 text-green-400" />
                    Entry Zone
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Min:</span>
                      <span className="text-white">${recommendation.entryZone.min.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Max:</span>
                      <span className="text-white">${recommendation.entryZone.max.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-red-400" />
                    Stop Loss
                  </h4>
                  <div className="text-lg font-bold text-red-400">
                    ${recommendation.stopLoss.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Price Targets */}
              <div className="p-4 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Target className="h-4 w-4 mr-2 text-blue-400" />
                  Price Targets
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  {recommendation.targets.map((target, index) => (
                    <div key={index} className="text-center">
                      <div className="text-sm text-slate-400">Target {index + 1}</div>
                      <div className="text-white font-bold">${target.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Levels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Support Levels</h4>
                  <div className="space-y-2">
                    {recommendation.keyLevels.support.map((level, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-slate-400">S{index + 1}:</span>
                        <span className="text-green-400">${level.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Resistance Levels</h4>
                  <div className="space-y-2">
                    {recommendation.keyLevels.resistance.map((level, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-slate-400">R{index + 1}:</span>
                        <span className="text-red-400">${level.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Reasoning */}
              <div className="p-4 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">AI Analysis</h4>
                <ul className="space-y-2">
                  {recommendation.reasoning.map((reason, index) => (
                    <li key={index} className="text-sm text-slate-300 flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="market" className="mt-6 space-y-6">
              <div className="p-4 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-4">Market Condition Analysis</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-slate-400">Trend</div>
                    <div className={`text-lg font-bold ${
                      marketCondition.trend === 'BULLISH' ? 'text-green-400' :
                      marketCondition.trend === 'BEARISH' ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {marketCondition.trend}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Strength</div>
                    <div className="text-lg font-bold text-white">{marketCondition.strength}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Volatility</div>
                    <div className="text-lg font-bold text-white">{marketCondition.volatility}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Momentum</div>
                    <div className="text-lg font-bold text-white">{marketCondition.momentum}</div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeframes" className="mt-6">
              <div className="space-y-3">
                <h4 className="text-white font-medium">Multi-Timeframe Analysis</h4>
                {multiTimeframeAnalysis?.map((tf: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant="outline" className="text-slate-300">
                        {tf.timeframe}
                      </Badge>
                      <div className={`flex items-center space-x-2 ${getActionColor(tf.action)}`}>
                        {getActionIcon(tf.action)}
                        <span className="font-medium">{tf.action}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-bold">{tf.confidence}%</div>
                      <div className="text-xs text-slate-400">{tf.trend}</div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Select a timeframe and click "Analyze" to get AI recommendations</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
