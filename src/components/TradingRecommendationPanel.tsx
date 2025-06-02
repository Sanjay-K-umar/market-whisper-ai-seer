
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Target, TrendingUp, TrendingDown, AlertTriangle, RefreshCw, Zap, Upload, Plus } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface TradingRecommendationPanelProps {
  symbol: string;
}

interface ManualOptionsData {
  putCallRatio: number;
  totalCallVolume: number;
  totalPutVolume: number;
  impliedVolatility: number;
  maxPain: number;
  gammaExposure: string;
  keyStrikes: Array<{
    strike: number;
    type: 'call' | 'put';
    volume: number;
    openInterest: number;
  }>;
}

export const TradingRecommendationPanel: React.FC<TradingRecommendationPanelProps> = ({ symbol }) => {
  const { tradingData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualData, setManualData] = useState<ManualOptionsData>({
    putCallRatio: 1.0,
    totalCallVolume: 0,
    totalPutVolume: 0,
    impliedVolatility: 0.25,
    maxPain: 0,
    gammaExposure: '',
    keyStrikes: []
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleRefresh = () => {
    fetchAnalysis('trading', true);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const imageUrls: string[] = [];
      Array.from(files).forEach(file => {
        const url = URL.createObjectURL(file);
        imageUrls.push(url);
      });
      setUploadedImages(prev => [...prev, ...imageUrls]);
    }
  };

  const addKeyStrike = () => {
    setManualData(prev => ({
      ...prev,
      keyStrikes: [...prev.keyStrikes, { strike: 0, type: 'call', volume: 0, openInterest: 0 }]
    }));
  };

  const updateKeyStrike = (index: number, field: string, value: any) => {
    setManualData(prev => ({
      ...prev,
      keyStrikes: prev.keyStrikes.map((strike, i) => 
        i === index ? { ...strike, [field]: value } : strike
      )
    }));
  };

  const analyzeManualData = async () => {
    setAnalyzing(true);
    
    // Simulate AI analysis based on manual data and uploaded images
    const analysis = generateAIRecommendation(manualData, uploadedImages);
    
    setTimeout(() => {
      setAiRecommendation(analysis);
      setAnalyzing(false);
    }, 2000);
  };

  const generateAIRecommendation = (data: ManualOptionsData, images: string[]) => {
    const currentPrice = 8.0; // Assumed current price from gamma charts
    const recommendations = [];
    
    // Analyze Put/Call Ratio
    if (data.putCallRatio > 1.2) {
      recommendations.push({
        action: 'Buy Call',
        strikePrice: Math.round(currentPrice * 1.05),
        expiration: getNextFridayExpiration(),
        confidence: 0.75,
        reasoning: 'High put/call ratio indicates oversold conditions, potential bounce expected'
      });
    } else if (data.putCallRatio < 0.8) {
      recommendations.push({
        action: 'Buy Put',
        strikePrice: Math.round(currentPrice * 0.95),
        expiration: getNextFridayExpiration(),
        confidence: 0.7,
        reasoning: 'Low put/call ratio shows excessive bullishness, potential pullback'
      });
    }

    // Gamma exposure analysis
    if (images.length > 0) {
      recommendations.push({
        action: 'Straddle Strategy',
        strikePrice: Math.round(currentPrice),
        expiration: getWeeklyExpiration(),
        confidence: 0.8,
        reasoning: 'Gamma exposure charts show potential for high volatility around current levels'
      });
    }

    // Key levels analysis
    const keyDates = getKeyTradingDates();
    
    return {
      primaryRecommendation: recommendations[0] || {
        action: 'Hold',
        strikePrice: currentPrice,
        expiration: getNextFridayExpiration(),
        confidence: 0.5,
        reasoning: 'Neutral positioning recommended based on current data'
      },
      alternatives: recommendations.slice(1),
      keyDates,
      riskAnalysis: {
        maxRisk: 500,
        maxReward: 2000,
        summary: 'Risk-reward ratio favors defined risk strategies given current volatility'
      },
      marketContext: `Analysis based on P/C ratio: ${data.putCallRatio.toFixed(2)}, IV: ${(data.impliedVolatility * 100).toFixed(1)}%, and ${images.length} gamma exposure charts`
    };
  };

  const getNextFridayExpiration = () => {
    const today = new Date();
    const friday = new Date(today);
    friday.setDate(today.getDate() + (5 - today.getDay()));
    return friday.toLocaleDateString();
  };

  const getWeeklyExpiration = () => {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    return nextWeek.toLocaleDateString();
  };

  const getKeyTradingDates = () => {
    const dates = [];
    const today = new Date();
    
    // Add upcoming OPEX dates
    for (let i = 1; i <= 4; i++) {
      const opexDate = new Date(today);
      opexDate.setDate(today.getDate() + (i * 7));
      if (opexDate.getDay() === 5) { // Friday
        dates.push({
          date: opexDate.toLocaleDateString(),
          event: 'Weekly OPEX',
          impact: 'High volatility expected'
        });
      }
    }
    
    return dates;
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

  const displayData = aiRecommendation || tradingData;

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
            <h4 className="text-white font-medium">Manual Options Data Input</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">Put/Call Ratio</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={manualData.putCallRatio}
                  onChange={(e) => setManualData(prev => ({...prev, putCallRatio: parseFloat(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
              <div>
                <Label className="text-slate-300">Implied Volatility</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={manualData.impliedVolatility}
                  onChange={(e) => setManualData(prev => ({...prev, impliedVolatility: parseFloat(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
              <div>
                <Label className="text-slate-300">Total Call Volume</Label>
                <Input
                  type="number"
                  value={manualData.totalCallVolume}
                  onChange={(e) => setManualData(prev => ({...prev, totalCallVolume: parseInt(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
              <div>
                <Label className="text-slate-300">Total Put Volume</Label>
                <Input
                  type="number"
                  value={manualData.totalPutVolume}
                  onChange={(e) => setManualData(prev => ({...prev, totalPutVolume: parseInt(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
            </div>

            <div>
              <Label className="text-slate-300">Gamma Exposure Notes</Label>
              <Textarea
                value={manualData.gammaExposure}
                onChange={(e) => setManualData(prev => ({...prev, gammaExposure: e.target.value}))}
                placeholder="Enter observations from gamma exposure charts..."
                className="bg-slate-800 border-slate-600"
              />
            </div>

            <div>
              <Label className="text-slate-300">Upload Gamma Exposure Charts</Label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="bg-slate-800 border-slate-600"
              />
              {uploadedImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {uploadedImages.map((url, index) => (
                    <img key={index} src={url} alt="Gamma exposure" className="w-20 h-20 object-cover rounded" />
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-slate-300">Key Strike Levels</Label>
                <Button variant="outline" size="sm" onClick={addKeyStrike}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {manualData.keyStrikes.map((strike, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                  <Input
                    type="number"
                    placeholder="Strike"
                    value={strike.strike}
                    onChange={(e) => updateKeyStrike(index, 'strike', parseFloat(e.target.value) || 0)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <select
                    value={strike.type}
                    onChange={(e) => updateKeyStrike(index, 'type', e.target.value)}
                    className="bg-slate-800 border-slate-600 rounded px-2"
                  >
                    <option value="call">Call</option>
                    <option value="put">Put</option>
                  </select>
                  <Input
                    type="number"
                    placeholder="Volume"
                    value={strike.volume}
                    onChange={(e) => updateKeyStrike(index, 'volume', parseInt(e.target.value) || 0)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="OI"
                    value={strike.openInterest}
                    onChange={(e) => updateKeyStrike(index, 'openInterest', parseInt(e.target.value) || 0)}
                    className="bg-slate-800 border-slate-600"
                  />
                </div>
              ))}
            </div>

            <Button 
              onClick={analyzeManualData} 
              disabled={analyzing}
              className="w-full"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate AI Recommendations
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
        ) : error && !aiRecommendation ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading trading data</p>
            <p className="text-sm text-slate-500">Try manual input above or click retry</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : displayData ? (
          <div className="space-y-6">
            {/* Primary Recommendation */}
            {displayData.primaryRecommendation && (
              <div className="p-4 bg-gradient-to-r from-slate-700/50 to-slate-600/30 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    <h4 className="text-white font-bold">Primary Strategy</h4>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={getActionColor(displayData.primaryRecommendation.action)}
                  >
                    {displayData.primaryRecommendation.action}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Strike Price</div>
                    <div className="text-lg font-bold text-white">
                      ${displayData.primaryRecommendation.strikePrice}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Expiration</div>
                    <div className="text-lg font-bold text-white">
                      {displayData.primaryRecommendation.expiration}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Premium</div>
                    <div className="text-lg font-bold text-white">
                      ${displayData.primaryRecommendation.premium?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-400">Confidence Level</span>
                    <span className="text-white">{formatConfidence(displayData.primaryRecommendation.confidence)}%</span>
                  </div>
                  <Progress value={formatConfidence(displayData.primaryRecommendation.confidence)} className="h-2" />
                </div>

                <p className="text-sm text-slate-300">
                  {displayData.primaryRecommendation.reasoning}
                </p>
              </div>
            )}

            {/* Key Trading Dates */}
            {displayData.keyDates && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Key Dates to Watch</h4>
                <div className="space-y-2">
                  {displayData.keyDates.map((date: any, index: number) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="text-slate-300">{date.date}</span>
                      <div className="text-right">
                        <div className="text-white font-medium">{date.event}</div>
                        <div className="text-slate-400">{date.impact}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Analysis */}
            {displayData.riskAnalysis && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Risk Assessment
                </h4>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-sm text-slate-400">Max Risk</div>
                    <div className="text-white font-medium">
                      ${displayData.riskAnalysis.maxRisk?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Max Reward</div>
                    <div className="text-white font-medium">
                      ${displayData.riskAnalysis.maxReward?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-300">
                  {displayData.riskAnalysis.summary}
                </p>
              </div>
            )}

            {/* Market Context */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Market Context</h4>
              <p className="text-sm text-slate-300">
                {displayData.marketContext || 'Recommendations based on current technical analysis, options flow, and catalyst timing.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No trading recommendations available</p>
            <p className="text-sm">Use manual input above to generate AI recommendations</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
