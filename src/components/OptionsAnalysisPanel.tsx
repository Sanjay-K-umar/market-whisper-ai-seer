
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, DollarSign, RefreshCw, AlertTriangle, Activity, Plus } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

interface ManualOptionsData {
  currentPrice: number;
  putCallRatio: number;
  totalCallVolume: number;
  totalPutVolume: number;
  totalCallOI: number;
  totalPutOI: number;
  impliedVolatility: number;
  maxPain: number;
  calls: Array<{
    strike: number;
    lastPrice: number;
    volume: number;
    openInterest: number;
  }>;
  puts: Array<{
    strike: number;
    lastPrice: number;
    volume: number;
    openInterest: number;
  }>;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualData, setManualData] = useState<ManualOptionsData>({
    currentPrice: 8.0,
    putCallRatio: 1.0,
    totalCallVolume: 0,
    totalPutVolume: 0,
    totalCallOI: 0,
    totalPutOI: 0,
    impliedVolatility: 0.25,
    maxPain: 8.0,
    calls: [],
    puts: []
  });
  const [useManualData, setUseManualData] = useState(false);

  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${value.type}: ${value.name} (${value.strength})`;
      }
      if (value && value.value !== undefined) {
        return String(value.value);
      }
      if (value && value.signal) {
        return String(value.signal);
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
    fetchAnalysis('options', true);
  };

  const addCall = () => {
    setManualData(prev => ({
      ...prev,
      calls: [...prev.calls, { strike: 0, lastPrice: 0, volume: 0, openInterest: 0 }]
    }));
  };

  const addPut = () => {
    setManualData(prev => ({
      ...prev,
      puts: [...prev.puts, { strike: 0, lastPrice: 0, volume: 0, openInterest: 0 }]
    }));
  };

  const updateCall = (index: number, field: string, value: any) => {
    setManualData(prev => ({
      ...prev,
      calls: prev.calls.map((call, i) => 
        i === index ? { ...call, [field]: parseFloat(value) || 0 } : call
      )
    }));
  };

  const updatePut = (index: number, field: string, value: any) => {
    setManualData(prev => ({
      ...prev,
      puts: prev.puts.map((put, i) => 
        i === index ? { ...put, [field]: parseFloat(value) || 0 } : put
      )
    }));
  };

  const formatVolume = (volume: any) => {
    const numVolume = safeNumber(volume);
    if (numVolume >= 1000000) {
      return `${(numVolume / 1000000).toFixed(1)}M`;
    }
    if (numVolume >= 1000) {
      return `${(numVolume / 1000).toFixed(0)}K`;
    }
    return numVolume.toString();
  };

  const formatPrice = (price: any) => {
    const numPrice = safeNumber(price);
    return `$${numPrice.toFixed(2)}`;
  };

  const getSentimentColor = (sentiment: any) => {
    const sentimentStr = safeString(sentiment).toLowerCase();
    if (sentimentStr.includes('bullish') || sentimentStr.includes('positive')) return 'text-green-400';
    if (sentimentStr.includes('bearish') || sentimentStr.includes('negative')) return 'text-red-400';
    return 'text-yellow-400';
  };

  const renderOptionData = (label: string, value: any, formatter?: (v: any) => string) => {
    const displayValue = formatter ? formatter(value) : safeString(value);
    return (
      <div className="flex justify-between items-center">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-medium">{displayValue}</span>
      </div>
    );
  };

  const getPutCallInterpretation = (ratio: number) => {
    if (ratio > 1.2) return 'Bearish sentiment (high put activity)';
    if (ratio < 0.8) return 'Bullish sentiment (high call activity)';
    return 'Neutral sentiment';
  };

  const displayData = useManualData ? manualData : optionsData;

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Options Analysis</span>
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
            <div className="flex items-center justify-between">
              <h4 className="text-white font-medium">Manual Options Data</h4>
              <Button
                variant={useManualData ? "default" : "outline"}
                size="sm"
                onClick={() => setUseManualData(!useManualData)}
              >
                {useManualData ? "Using Manual Data" : "Use Manual Data"}
              </Button>
            </div>
            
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
                <Label className="text-slate-300">Max Pain</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={manualData.maxPain}
                  onChange={(e) => setManualData(prev => ({...prev, maxPain: parseFloat(e.target.value) || 0}))}
                  className="bg-slate-800 border-slate-600"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-slate-300">Active Call Options</Label>
                <Button variant="outline" size="sm" onClick={addCall}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {manualData.calls.map((call, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                  <Input
                    type="number"
                    placeholder="Strike"
                    value={call.strike}
                    onChange={(e) => updateCall(index, 'strike', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    step="0.01"
                    value={call.lastPrice}
                    onChange={(e) => updateCall(index, 'lastPrice', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="Volume"
                    value={call.volume}
                    onChange={(e) => updateCall(index, 'volume', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="OI"
                    value={call.openInterest}
                    onChange={(e) => updateCall(index, 'openInterest', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-slate-300">Active Put Options</Label>
                <Button variant="outline" size="sm" onClick={addPut}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {manualData.puts.map((put, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                  <Input
                    type="number"
                    placeholder="Strike"
                    value={put.strike}
                    onChange={(e) => updatePut(index, 'strike', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    step="0.01"
                    value={put.lastPrice}
                    onChange={(e) => updatePut(index, 'lastPrice', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="Volume"
                    value={put.volume}
                    onChange={(e) => updatePut(index, 'volume', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                  <Input
                    type="number"
                    placeholder="OI"
                    value={put.openInterest}
                    onChange={(e) => updatePut(index, 'openInterest', e.target.value)}
                    className="bg-slate-800 border-slate-600"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error && !useManualData ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading options data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <p className="text-sm text-slate-500">Try using manual input above</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : displayData?.error && !useManualData ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{safeString(displayData.error)}</p>
            <p className="text-sm text-slate-500">Options data may not be available for this symbol</p>
            <p className="text-sm text-slate-500">Try using manual input above</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : displayData ? (
          <div className="space-y-6">
            {/* Put/Call Ratio */}
            <div className="p-4 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg border border-purple-500/30">
              <h4 className="text-white font-medium mb-2">Put/Call Ratio</h4>
              <div className="text-2xl font-bold text-white mb-2">
                {safeNumber(displayData.putCallRatio || 0).toFixed(2)}
              </div>
              <div className="text-sm text-slate-300">
                {getPutCallInterpretation(safeNumber(displayData.putCallRatio || 1))}
              </div>
            </div>

            {/* Key Metrics */}
            <div className="space-y-3">
              <h4 className="text-white font-medium">Key Metrics</h4>
              <div className="space-y-2">
                {renderOptionData('Current Price', displayData.currentPrice, formatPrice)}
                {renderOptionData('Total Call Volume', displayData.totalCallVolume, formatVolume)}
                {renderOptionData('Total Put Volume', displayData.totalPutVolume, formatVolume)}
                {renderOptionData('Call Open Interest', displayData.totalCallOI, formatVolume)}
                {renderOptionData('Put Open Interest', displayData.totalPutOI, formatVolume)}
                {renderOptionData('Implied Volatility', displayData.impliedVolatility, (v) => `${(safeNumber(v) * 100).toFixed(1)}%`)}
                {displayData.maxPain && renderOptionData('Max Pain', displayData.maxPain, formatPrice)}
              </div>
            </div>

            {/* Most Active Calls */}
            {displayData.calls && Array.isArray(displayData.calls) && displayData.calls.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Most Active Calls</h4>
                <div className="space-y-2">
                  {displayData.calls.slice(0, 5).map((call: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-green-400 font-medium">
                          ${safeNumber(call.strike).toFixed(2)} Call
                        </span>
                        <span className="text-white">
                          {formatPrice(call.lastPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Vol: {formatVolume(call.volume)} | OI: {formatVolume(call.openInterest)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Most Active Puts */}
            {displayData.puts && Array.isArray(displayData.puts) && displayData.puts.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Most Active Puts</h4>
                <div className="space-y-2">
                  {displayData.puts.slice(0, 5).map((put: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-red-400 font-medium">
                          ${safeNumber(put.strike).toFixed(2)} Put
                        </span>
                        <span className="text-white">
                          {formatPrice(put.lastPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Vol: {formatVolume(put.volume)} | OI: {formatVolume(put.openInterest)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {useManualData 
                  ? `Manual options data shows ${getPutCallInterpretation(displayData.putCallRatio)} based on current positioning and flow.`
                  : safeString(displayData.summary) || 'Options activity analysis shows current market sentiment and institutional positioning.'
                }
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options analysis data available</p>
            <p className="text-sm">Use manual input above to analyze your options data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
