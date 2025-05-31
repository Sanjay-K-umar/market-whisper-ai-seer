
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Target, Zap, Shield, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface OptionsAnalysisPanelProps {
  symbol: string;
}

export const OptionsAnalysisPanel: React.FC<OptionsAnalysisPanelProps> = ({ symbol }) => {
  const { optionsData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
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
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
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
            <p className="text-yellow-400">{optionsData.error}</p>
            {optionsData.dataSources && (
              <DataSourceLabel 
                source={optionsData.dataSources.price}
                status={optionsData.dataSources.status}
                className="justify-center mt-4"
              />
            )}
            <Badge variant="outline" className="mt-4 border-purple-400 text-purple-400">
              Upgrade to Premium APIs for Options Data
            </Badge>
          </div>
        ) : optionsData ? (
          <div className="space-y-6">
            {/* Current Price Display */}
            {optionsData.currentPrice && (
              <div className="p-3 bg-slate-700/50 rounded-lg text-center">
                <div className="text-sm text-slate-400">Current Price</div>
                <div className="text-2xl font-bold text-white">
                  ${optionsData.currentPrice.toFixed(2)}
                </div>
                <div className="text-xs text-green-400 mt-1">Live Price Data Available</div>
              </div>
            )}

            {/* Options Data Unavailable Notice */}
            <div className="p-4 bg-slate-700/30 rounded-lg border border-yellow-500/20">
              <h4 className="text-white font-medium mb-2 flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                Options Data Requirements
              </h4>
              <div className="space-y-2 text-sm text-slate-300">
                <p>• Put/Call Ratios require real-time options data</p>
                <p>• Implied Volatility needs options chain access</p>
                <p>• Strike analysis requires premium market data</p>
                <p>• Gamma exposure calculations need institutional feeds</p>
              </div>
              <Badge variant="outline" className="mt-3 border-purple-400 text-purple-400">
                Consider upgrading to premium APIs
              </Badge>
            </div>

            {/* Available Data Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Available Analysis</h4>
              <p className="text-sm text-slate-300">
                {optionsData.summary}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No options analysis data available</p>
            <p className="text-sm">Premium API access required for options data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
