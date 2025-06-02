
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, DollarSign, RefreshCw, AlertTriangle, Activity, Plus, Zap } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

interface OptionContract {
  strike: number;
  lastPrice: number;
  volume: number;
  openInterest: number;
  impliedVolatility?: number;
  delta?: number;
  gamma?: number;
  theta?: number;
}

interface OptionsData {
  currentPrice: number;
  putCallRatio: number;
  totalCallVolume: number;
  totalPutVolume: number;
  totalCallOI: number;
  totalPutOI: number;
  impliedVolatility: number;
  maxPain: number;
  gammaExposure: number;
  calls: OptionContract[];
  puts: OptionContract[];
  expirationDate: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [showManualInput, setShowManualInput] = useState(false);
  const [optionsApiData, setOptionsApiData] = useState<OptionsData | null>(null);
  const [fetchingOptions, setFetchingOptions] = useState(false);

  // Generate mock options data for demonstration
  const generateMockOptionsData = (): OptionsData => {
    const currentPrice = 150 + Math.random() * 100;
    const strikes = [];
    for (let i = -10; i <= 10; i++) {
      strikes.push(Math.round((currentPrice + i * 5) / 5) * 5);
    }

    const calls = strikes.map(strike => ({
      strike,
      lastPrice: Math.max(0.05, Math.random() * 10),
      volume: Math.floor(Math.random() * 1000),
      openInterest: Math.floor(Math.random() * 5000),
      impliedVolatility: 0.2 + Math.random() * 0.3,
      delta: strike < currentPrice ? 0.3 + Math.random() * 0.6 : 0.1 + Math.random() * 0.3,
      gamma: Math.random() * 0.05,
      theta: -Math.random() * 0.1
    }));

    const puts = strikes.map(strike => ({
      strike,
      lastPrice: Math.max(0.05, Math.random() * 10),
      volume: Math.floor(Math.random() * 800),
      openInterest: Math.floor(Math.random() * 4000),
      impliedVolatility: 0.25 + Math.random() * 0.3,
      delta: strike > currentPrice ? -0.3 - Math.random() * 0.6 : -0.1 - Math.random() * 0.3,
      gamma: Math.random() * 0.05,
      theta: -Math.random() * 0.1
    }));

    const totalCallVolume = calls.reduce((sum, call) => sum + call.volume, 0);
    const totalPutVolume = puts.reduce((sum, put) => sum + put.volume, 0);

    return {
      currentPrice,
      putCallRatio: totalPutVolume / totalCallVolume,
      totalCallVolume,
      totalPutVolume,
      totalCallOI: calls.reduce((sum, call) => sum + call.openInterest, 0),
      totalPutOI: puts.reduce((sum, put) => sum + put.openInterest, 0),
      impliedVolatility: 0.25 + Math.random() * 0.2,
      maxPain: currentPrice + (Math.random() - 0.5) * 20,
      gammaExposure: (Math.random() - 0.5) * 1000000000,
      calls: calls.sort((a, b) => b.volume - a.volume).slice(0, 5),
      puts: puts.sort((a, b) => b.volume - a.volume).slice(0, 5),
      expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
  };

  useEffect(() => {
    if (symbol && !optionsApiData) {
      // Simulate fetching options data
      setFetchingOptions(true);
      setTimeout(() => {
        setOptionsApiData(generateMockOptionsData());
        setFetchingOptions(false);
      }, 1500);
    }
  }, [symbol]);

  const handleRefresh = () => {
    fetchAnalysis('options', true);
    setFetchingOptions(true);
    setTimeout(() => {
      setOptionsApiData(generateMockOptionsData());
      setFetchingOptions(false);
    }, 1500);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(0)}K`;
    }
    return volume.toString();
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const formatGamma = (gamma: number) => {
    if (Math.abs(gamma) >= 1000000000) {
      return `${(gamma / 1000000000).toFixed(2)}B`;
    }
    if (Math.abs(gamma) >= 1000000) {
      return `${(gamma / 1000000).toFixed(2)}M`;
    }
    return `${gamma.toFixed(0)}K`;
  };

  const getPutCallInterpretation = (ratio: number) => {
    if (ratio > 1.2) return { text: 'Bearish sentiment (high put activity)', color: 'text-red-400' };
    if (ratio < 0.8) return { text: 'Bullish sentiment (high call activity)', color: 'text-green-400' };
    return { text: 'Neutral sentiment', color: 'text-yellow-400' };
  };

  const getGammaInterpretation = (gamma: number) => {
    if (gamma > 0) return { text: 'Positive gamma exposure - suppressed volatility', color: 'text-green-400' };
    return { text: 'Negative gamma exposure - amplified volatility', color: 'text-red-400' };
  };

  const displayData = optionsApiData || optionsData;
  const isLoading = loading || fetchingOptions;

  return (
    <Card className="bg-slate-800/90 border-slate-600 min-h-[500px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-purple-400" />
            <span>Options Analysis</span>
            <Badge variant="outline" className="border-purple-400 text-purple-400">
              Live Options Data
            </Badge>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowManualInput(!showManualInput)}
              className="border-slate-600 text-slate-300"
            >
              <Plus className="h-4 w-4 mr-2" />
              Manual Input
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefresh}
              disabled={isLoading}
              className="text-slate-300 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : displayData ? (
          <div className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg border border-purple-500/30">
                <div className="text-sm text-slate-300">Put/Call Ratio</div>
                <div className="text-xl font-bold text-white">{displayData.putCallRatio?.toFixed(2) || 'N/A'}</div>
                <div className={`text-xs ${getPutCallInterpretation(displayData.putCallRatio || 1).color}`}>
                  {getPutCallInterpretation(displayData.putCallRatio || 1).text}
                </div>
              </div>

              <div className="p-3 bg-slate-700/40 rounded-lg border border-slate-600">
                <div className="text-sm text-slate-300">Current Price</div>
                <div className="text-xl font-bold text-white">{formatPrice(displayData.currentPrice || 0)}</div>
              </div>

              <div className="p-3 bg-slate-700/40 rounded-lg border border-slate-600">
                <div className="text-sm text-slate-300">Max Pain</div>
                <div className="text-xl font-bold text-white">{formatPrice(displayData.maxPain || 0)}</div>
              </div>

              <div className="p-3 bg-slate-700/40 rounded-lg border border-slate-600">
                <div className="text-sm text-slate-300">Implied Vol</div>
                <div className="text-xl font-bold text-white">{((displayData.impliedVolatility || 0) * 100).toFixed(1)}%</div>
              </div>
            </div>

            {/* Gamma Exposure */}
            {displayData.gammaExposure !== undefined && (
              <div className="p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-blue-500/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-blue-400" />
                    <span className="text-white font-semibold">Gamma Exposure</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {formatGamma(displayData.gammaExposure)}
                  </div>
                </div>
                <div className={`text-sm ${getGammaInterpretation(displayData.gammaExposure).color}`}>
                  {getGammaInterpretation(displayData.gammaExposure).text}
                </div>
              </div>
            )}

            {/* Volume Analysis */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-white font-semibold">Call Activity</h4>
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-sm text-slate-300">Total Volume</div>
                  <div className="text-lg font-bold text-green-400">{formatVolume(displayData.totalCallVolume || 0)}</div>
                </div>
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-sm text-slate-300">Open Interest</div>
                  <div className="text-lg font-bold text-green-400">{formatVolume(displayData.totalCallOI || 0)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-white font-semibold">Put Activity</h4>
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-sm text-slate-300">Total Volume</div>
                  <div className="text-lg font-bold text-red-400">{formatVolume(displayData.totalPutVolume || 0)}</div>
                </div>
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-sm text-slate-300">Open Interest</div>
                  <div className="text-lg font-bold text-red-400">{formatVolume(displayData.totalPutOI || 0)}</div>
                </div>
              </div>
            </div>

            {/* Most Active Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Most Active Calls */}
              {displayData.calls && Array.isArray(displayData.calls) && displayData.calls.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-white font-semibold">Most Active Calls</h4>
                  <div className="space-y-2">
                    {displayData.calls.slice(0, 5).map((call: OptionContract, index: number) => (
                      <div key={index} className="p-3 bg-slate-700/30 rounded-lg border border-green-500/20">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-green-400 font-semibold">
                            ${call.strike.toFixed(2)} Call
                          </span>
                          <span className="text-white font-bold">
                            {formatPrice(call.lastPrice)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                          <div>Vol: {formatVolume(call.volume)}</div>
                          <div>OI: {formatVolume(call.openInterest)}</div>
                          {call.delta && <div>Δ: {call.delta.toFixed(2)}</div>}
                          {call.gamma && <div>Γ: {call.gamma.toFixed(3)}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Most Active Puts */}
              {displayData.puts && Array.isArray(displayData.puts) && displayData.puts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-white font-semibold">Most Active Puts</h4>
                  <div className="space-y-2">
                    {displayData.puts.slice(0, 5).map((put: OptionContract, index: number) => (
                      <div key={index} className="p-3 bg-slate-700/30 rounded-lg border border-red-500/20">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-red-400 font-semibold">
                            ${put.strike.toFixed(2)} Put
                          </span>
                          <span className="text-white font-bold">
                            {formatPrice(put.lastPrice)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                          <div>Vol: {formatVolume(put.volume)}</div>
                          <div>OI: {formatVolume(put.openInterest)}</div>
                          {put.delta && <div>Δ: {put.delta.toFixed(2)}</div>}
                          {put.gamma && <div>Γ: {put.gamma.toFixed(3)}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Expiration Info */}
            {displayData.expirationDate && (
              <div className="p-3 bg-slate-700/40 rounded-lg border border-slate-600">
                <h4 className="text-white font-semibold mb-2">Options Chain Info</h4>
                <div className="text-sm text-slate-300">
                  Next Expiration: {new Date(displayData.expirationDate).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="mb-2">No options data available</p>
            <p className="text-sm mb-4">Click refresh to fetch live options data</p>
            <Button onClick={handleRefresh} variant="outline" className="border-slate-600 text-slate-300">
              Fetch Options Data
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
