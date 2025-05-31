import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Target, Zap, Shield, RefreshCw, AlertTriangle, BarChart3 } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);
  const [useAlternativeAPI, setUseAlternativeAPI] = useState(false);

  const handleRefresh = () => {
    fetchAnalysis('options', true);
  };

  const handleAPISwitch = (checked: boolean) => {
    setUseAlternativeAPI(checked);
    // You could add logic here to pass the API preference to the backend
    fetchAnalysis('options', true);
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Options Analysis</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="api-switch" className="text-sm text-slate-400">
                Enhanced API
              </Label>
              <Switch
                id="api-switch"
                checked={useAlternativeAPI}
                onCheckedChange={handleAPISwitch}
                disabled={loading}
              />
            </div>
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
        {optionsData?.dataSources && (
          <DataSourceLabel 
            source={optionsData.dataSources.options}
            status={optionsData.dataSources.status}
            timestamp={optionsData.timestamp}
          />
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
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading options data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : optionsData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400 mb-4">{optionsData.error}</p>
            {optionsData.dataSources && (
              <DataSourceLabel 
                source={optionsData.dataSources.options}
                status={optionsData.dataSources.status}
                className="justify-center mb-4"
              />
            )}
            
            {/* Data Source Information */}
            <div className="bg-slate-700/30 rounded-lg p-4 mb-4">
              <h4 className="text-white font-medium mb-2 flex items-center">
                <BarChart3 className="h-4 w-4 mr-2" />
                Options Data Sources
              </h4>
              <div className="space-y-3 text-sm text-slate-300">
                <div className="border border-slate-600 rounded p-3">
                  <div className="font-medium text-green-400 mb-1">✓ Yahoo Finance (Free)</div>
                  <p className="text-xs text-slate-400">Basic options chain, expiration dates, put/call ratio</p>
                </div>
                <div className="border border-slate-600 rounded p-3">
                  <div className="font-medium text-blue-400 mb-1">⭐ Enhanced Parser (Free)</div>
                  <p className="text-xs text-slate-400">Improved options parsing, open interest, volume analysis</p>
                </div>
                <div className="border border-slate-600 rounded p-3">
                  <div className="font-medium text-purple-400 mb-1">⭐ Premium APIs</div>
                  <p className="text-xs text-slate-400">Real-time Greeks, historical data, advanced analytics</p>
                </div>
              </div>
            </div>

            <Badge variant="outline" className="border-purple-400 text-purple-400 mb-4">
              Try switching APIs above for better data
            </Badge>
          </div>
        ) : optionsData ? (
          <div className="space-y-6">
            {/* Data Source Info */}
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="border-green-400 text-green-400">
                Source: {optionsData.source || 'Yahoo Finance'}
              </Badge>
              {optionsData.currentPrice && (
                <div className="text-right">
                  <div className="text-sm text-slate-400">Current Price</div>
                  <div className="text-lg font-bold text-white">
                    ${optionsData.currentPrice.toFixed(2)}
                  </div>
                </div>
              )}
            </div>

            {/* Options Metrics */}
            {optionsData.putCallRatio !== undefined && (
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-sm text-slate-400">Put/Call Ratio</div>
                  <div className="text-xl font-bold text-white">
                    {optionsData.putCallRatio.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {optionsData.putCallRatio > 1 ? 'Bearish' : 'Bullish'} sentiment
                  </div>
                </div>

                {optionsData.impliedVolatility !== undefined && (
                  <div className="p-3 bg-slate-700/30 rounded-lg">
                    <div className="text-sm text-slate-400">Implied Volatility</div>
                    <div className="text-xl font-bold text-white">
                      {(optionsData.impliedVolatility * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-500">
                      {optionsData.impliedVolatility > 0.3 ? 'High' : optionsData.impliedVolatility > 0.2 ? 'Moderate' : 'Low'} volatility
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Volume Analysis */}
            {(optionsData.totalCallVolume || optionsData.totalPutVolume) && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Options Volume</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Call Volume:</span>
                    <span className="text-green-400 font-medium">
                      {optionsData.totalCallVolume?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Put Volume:</span>
                    <span className="text-red-400 font-medium">
                      {optionsData.totalPutVolume?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Open Interest */}
            {(optionsData.totalCallOI || optionsData.totalPutOI) && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Open Interest</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Call OI:</span>
                    <span className="text-green-400 font-medium">
                      {optionsData.totalCallOI?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Put OI:</span>
                    <span className="text-red-400 font-medium">
                      {optionsData.totalPutOI?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Contracts Available */}
            {(optionsData.callsCount || optionsData.putsCount) && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Available Contracts</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Call Options:</span>
                    <span className="text-white font-medium">
                      {optionsData.callsCount || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Put Options:</span>
                    <span className="text-white font-medium">
                      {optionsData.putsCount || 0}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Top Options Contracts */}
            {(optionsData.calls || optionsData.puts) && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Top Contracts</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {optionsData.calls && optionsData.calls.length > 0 && (
                    <div>
                      <h5 className="text-green-400 font-medium mb-2">Calls</h5>
                      <div className="space-y-1 text-xs">
                        {optionsData.calls.slice(0, 3).map((call: any, i: number) => (
                          <div key={i} className="flex justify-between">
                            <span className="text-slate-400">${call.strike}</span>
                            <span className="text-green-400">${call.lastPrice?.toFixed(2) || 'N/A'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {optionsData.puts && optionsData.puts.length > 0 && (
                    <div>
                      <h5 className="text-red-400 font-medium mb-2">Puts</h5>
                      <div className="space-y-1 text-xs">
                        {optionsData.puts.slice(0, 3).map((put: any, i: number) => (
                          <div key={i} className="flex justify-between">
                            <span className="text-slate-400">${put.strike}</span>
                            <span className="text-red-400">${put.lastPrice?.toFixed(2) || 'N/A'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Expiration Dates */}
            {optionsData.expirationDates && optionsData.expirationDates.length > 0 && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-3">Next Expirations</h4>
                <div className="flex flex-wrap gap-2">
                  {optionsData.expirationDates.slice(0, 5).map((date, index) => (
                    <Badge key={index} variant="outline" className="border-slate-500 text-slate-300 text-xs">
                      {new Date(date).toLocaleDateString()}
                    </Badge>
                  ))}
                  {optionsData.expirationDates.length > 5 && (
                    <Badge variant="outline" className="border-slate-500 text-slate-400 text-xs">
                      +{optionsData.expirationDates.length - 5} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {optionsData.summary || "Options data available. Use API switcher to try different data sources for enhanced coverage."}
              </p>
            </div>

            {/* API Switch Notice */}
            {!useAlternativeAPI && (
              <div className="border border-blue-500/30 rounded-lg p-3 bg-blue-500/5">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-400 font-medium">Enhanced API Available</span>
                </div>
                <p className="text-xs text-slate-300">
                  Switch to Enhanced API above for better options parsing and additional metrics
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options data available</p>
            <p className="text-sm">Click refresh to load options analysis</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
