
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle, BarChart3, Calculator, Target } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [activeTab, setActiveTab] = useState('overview');

  const handleRefresh = () => {
    fetchAnalysis('options', true);
  };

  const formatPrice = (price: number) => `$${price?.toFixed(2) || '0.00'}`;
  const formatPercent = (percent: number) => `${(percent * 100)?.toFixed(1) || '0.0'}%`;
  const formatNumber = (num: number) => num?.toLocaleString() || '0';

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Options Analysis</span>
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
        {optionsData?.source && (
          <div className="text-xs text-slate-400">
            Source: {optionsData.source} • Updated: {optionsData.lastUpdated ? new Date(optionsData.lastUpdated).toLocaleString() : 'N/A'}
          </div>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-6 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading options data</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400 mb-4">{optionsData.error}</p>
            <p className="text-sm text-slate-500">{optionsData.summary}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry Analysis
            </Button>
          </div>
        ) : optionsData ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-slate-700/50">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="chains">Chains</TabsTrigger>
              <TabsTrigger value="gamma">Gamma</TabsTrigger>
              <TabsTrigger value="levels">Levels</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Current Price</div>
                  <div className="text-lg font-bold text-white">
                    {formatPrice(optionsData.currentPrice)}
                  </div>
                </div>
                <div className="p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">P/C Ratio</div>
                  <div className="text-lg font-bold text-white">
                    {optionsData.putCallRatio?.toFixed(2) || '0.00'}
                  </div>
                  <div className="text-xs text-slate-400">
                    {(optionsData.putCallRatio || 0) > 1 ? 'Bearish' : 'Bullish'}
                  </div>
                </div>
                <div className="p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Avg IV</div>
                  <div className="text-lg font-bold text-white">
                    {formatPercent(optionsData.impliedVolatility)}
                  </div>
                  <div className="text-xs text-slate-400">Implied Vol</div>
                </div>
                <div className="p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-sm text-slate-400">Gamma Flip</div>
                  <div className="text-lg font-bold text-white">
                    {formatPrice(optionsData.gammaFlipLevel)}
                  </div>
                  <div className="text-xs text-slate-400">
                    {optionsData.currentPrice > optionsData.gammaFlipLevel ? 'Above' : 'Below'}
                  </div>
                </div>
              </div>

              {/* Volume & Open Interest */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2 text-green-400" />
                    Call Activity
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Volume:</span>
                      <span className="text-white">{formatNumber(optionsData.totalCallVolume)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Open Interest:</span>
                      <span className="text-white">{formatNumber(optionsData.totalCallOI)}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <TrendingDown className="h-4 w-4 mr-2 text-red-400" />
                    Put Activity
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Volume:</span>
                      <span className="text-white">{formatNumber(optionsData.totalPutVolume)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Open Interest:</span>
                      <span className="text-white">{formatNumber(optionsData.totalPutOI)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analysis Summary */}
              <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <Calculator className="h-4 w-4 mr-2" />
                  Options Analysis Summary
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {optionsData.summary}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="chains" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Calls Table */}
                <div>
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2 text-green-400" />
                    Top Call Options
                  </h4>
                  <div className="bg-slate-700/30 rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-600">
                          <TableHead className="text-slate-300">Strike</TableHead>
                          <TableHead className="text-slate-300">Last</TableHead>
                          <TableHead className="text-slate-300">Vol</TableHead>
                          <TableHead className="text-slate-300">OI</TableHead>
                          <TableHead className="text-slate-300">IV</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(optionsData.calls || []).slice(0, 8).map((call: any, index: number) => (
                          <TableRow key={index} className="border-slate-600">
                            <TableCell className="text-white font-medium">{call.strike}</TableCell>
                            <TableCell className="text-white">{formatPrice(call.lastPrice)}</TableCell>
                            <TableCell className="text-slate-300">{formatNumber(call.volume)}</TableCell>
                            <TableCell className="text-slate-300">{formatNumber(call.openInterest)}</TableCell>
                            <TableCell className="text-slate-300">{formatPercent(call.impliedVolatility)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* Puts Table */}
                <div>
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <TrendingDown className="h-4 w-4 mr-2 text-red-400" />
                    Top Put Options
                  </h4>
                  <div className="bg-slate-700/30 rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-600">
                          <TableHead className="text-slate-300">Strike</TableHead>
                          <TableHead className="text-slate-300">Last</TableHead>
                          <TableHead className="text-slate-300">Vol</TableHead>
                          <TableHead className="text-slate-300">OI</TableHead>
                          <TableHead className="text-slate-300">IV</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(optionsData.puts || []).slice(0, 8).map((put: any, index: number) => (
                          <TableRow key={index} className="border-slate-600">
                            <TableCell className="text-white font-medium">{put.strike}</TableCell>
                            <TableCell className="text-white">{formatPrice(put.lastPrice)}</TableCell>
                            <TableCell className="text-slate-300">{formatNumber(put.volume)}</TableCell>
                            <TableCell className="text-slate-300">{formatNumber(put.openInterest)}</TableCell>
                            <TableCell className="text-slate-300">{formatPercent(put.impliedVolatility)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="gamma" className="space-y-4">
              <div className="p-4 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Gamma Exposure Analysis
                </h4>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 bg-slate-800/50 rounded">
                    <div className="text-sm text-slate-400">Total Gamma Exposure</div>
                    <div className="text-lg font-bold text-white">
                      ${optionsData.totalGammaExposure?.toFixed(2)}M
                    </div>
                    <div className="text-xs text-slate-400">per 1% move</div>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded">
                    <div className="text-sm text-slate-400">Gamma Environment</div>
                    <div className={`text-lg font-bold ${optionsData.totalGammaExposure > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {optionsData.totalGammaExposure > 0 ? 'Positive' : 'Negative'}
                    </div>
                    <div className="text-xs text-slate-400">
                      {optionsData.totalGammaExposure > 0 ? 'Dampening' : 'Amplifying'}
                    </div>
                  </div>
                </div>
                
                {/* Gamma by Strike */}
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {(optionsData.gammaExposureByStrike || []).map((item: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-slate-800/30 rounded">
                      <span className="text-slate-300">${item.strike}</span>
                      <span className={`font-medium ${item.gammaExposure >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {item.gammaExposure >= 0 ? '+' : ''}${item.gammaExposure.toFixed(2)}M
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="levels" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Support Levels */}
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <Target className="h-4 w-4 mr-2 text-green-400" />
                    Support Levels
                  </h4>
                  <div className="space-y-2">
                    {(optionsData.supportLevels || []).map((level: number, index: number) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-slate-800/30 rounded">
                        <span className="text-slate-300">Level {index + 1}</span>
                        <span className="text-green-400 font-medium">{formatPrice(level)}</span>
                      </div>
                    ))}
                    {(!optionsData.supportLevels || optionsData.supportLevels.length === 0) && (
                      <p className="text-slate-400 text-sm">No significant support levels identified</p>
                    )}
                  </div>
                </div>

                {/* Resistance Levels */}
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center">
                    <Target className="h-4 w-4 mr-2 text-red-400" />
                    Resistance Levels
                  </h4>
                  <div className="space-y-2">
                    {(optionsData.resistanceLevels || []).map((level: number, index: number) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-slate-800/30 rounded">
                        <span className="text-slate-300">Level {index + 1}</span>
                        <span className="text-red-400 font-medium">{formatPrice(level)}</span>
                      </div>
                    ))}
                    {(!optionsData.resistanceLevels || optionsData.resistanceLevels.length === 0) && (
                      <p className="text-slate-400 text-sm">No significant resistance levels identified</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Gamma Flip Level */}
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <h4 className="text-blue-400 font-medium mb-2 flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Gamma Flip Analysis
                </h4>
                <p className="text-sm text-slate-300 mb-2">
                  Current gamma flip level: <span className="text-blue-400 font-medium">{formatPrice(optionsData.gammaFlipLevel)}</span>
                </p>
                <p className="text-xs text-slate-400">
                  {optionsData.currentPrice > optionsData.gammaFlipLevel 
                    ? 'Price is above gamma flip - positive gamma environment may dampen volatility'
                    : 'Price is below gamma flip - negative gamma environment may amplify volatility'}
                </p>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options data available</p>
            <p className="text-sm">Click refresh to analyze options</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
