
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, Target, TrendingUp, AlertTriangle } from 'lucide-react';

interface PredictionPanelProps {
  symbol: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ symbol }) => {
  const [predictions, setPredictions] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPredictions = async () => {
      setLoading(true);
      // Mock data for now - replace with actual AI model predictions
      setTimeout(() => {
        setPredictions({
          shortTerm: {
            timeframe: '1 Day',
            direction: 'bullish',
            confidence: 73,
            targetPrice: 187.50,
            probability: 0.73,
            factors: ['Technical momentum', 'Volume surge', 'News sentiment']
          },
          mediumTerm: {
            timeframe: '1 Week',
            direction: 'bullish',
            confidence: 68,
            targetPrice: 192.00,
            probability: 0.68,
            factors: ['Earnings momentum', 'Sector rotation', 'Options flow']
          },
          longTerm: {
            timeframe: '1 Month',
            direction: 'neutral',
            confidence: 54,
            targetPrice: 188.00,
            probability: 0.54,
            factors: ['Market uncertainty', 'Economic indicators', 'Volatility']
          },
          signals: [
            {
              type: 'entry',
              strength: 'strong',
              price: 185.20,
              reason: 'Golden cross formation with high volume confirmation',
              confidence: 85
            },
            {
              type: 'exit',
              strength: 'medium',
              price: 192.00,
              reason: 'Approaching resistance with diverging RSI',
              confidence: 67
            }
          ],
          riskFactors: [
            { factor: 'Market volatility', impact: 'high', probability: 0.3 },
            { factor: 'Sector weakness', impact: 'medium', probability: 0.2 },
            { factor: 'Economic data', impact: 'medium', probability: 0.4 }
          ]
        });
        setLoading(false);
      }, 1500);
    };

    fetchPredictions();
  }, [symbol]);

  const getDirectionColor = (direction: string) => {
    switch (direction) {
      case 'bullish': return 'text-green-400 border-green-400';
      case 'bearish': return 'text-red-400 border-red-400';
      default: return 'text-yellow-400 border-yellow-400';
    }
  };

  const getSignalColor = (strength: string) => {
    switch (strength) {
      case 'strong': return 'border-green-400 text-green-400';
      case 'medium': return 'border-yellow-400 text-yellow-400';
      default: return 'border-red-400 text-red-400';
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Brain className="h-5 w-5" />
          <span>AI Predictions</span>
          <Badge variant="outline" className="ml-auto border-purple-400 text-purple-400">
            Multi-Model
          </Badge>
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
        ) : (
          <div className="space-y-6">
            {/* Time-based Predictions */}
            <div className="space-y-4">
              {[predictions.shortTerm, predictions.mediumTerm, predictions.longTerm].map((pred, index) => (
                <div key={index} className="p-4 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h4 className="text-white font-medium">{pred.timeframe}</h4>
                      <Badge variant="outline" className={getDirectionColor(pred.direction)}>
                        {pred.direction}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-bold">${pred.targetPrice}</div>
                      <div className="text-xs text-slate-400">Target</div>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-400">Confidence</span>
                      <span className="text-white">{pred.confidence}%</span>
                    </div>
                    <Progress value={pred.confidence} className="h-2" />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {pred.factors.map((factor: string, fIndex: number) => (
                      <Badge key={fIndex} variant="secondary" className="text-xs">
                        {factor}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Trading Signals */}
            <div>
              <h4 className="text-white font-medium mb-3 flex items-center">
                <Target className="h-4 w-4 mr-2" />
                Trading Signals
              </h4>
              <div className="space-y-3">
                {predictions.signals.map((signal: any, index: number) => (
                  <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={getSignalColor(signal.strength)}>
                          {signal.type.toUpperCase()}
                        </Badge>
                        <span className="text-white font-medium">${signal.price}</span>
                      </div>
                      <div className="text-sm text-slate-300">{signal.confidence}%</div>
                    </div>
                    <p className="text-sm text-slate-400">{signal.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Assessment */}
            <div>
              <h4 className="text-white font-medium mb-3 flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Risk Factors
              </h4>
              <div className="space-y-2">
                {predictions.riskFactors.map((risk: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/20 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-slate-300 text-sm">{risk.factor}</span>
                      <Badge variant="outline" className="text-xs border-orange-400 text-orange-400">
                        {risk.impact}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-400">
                      {(risk.probability * 100).toFixed(0)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
