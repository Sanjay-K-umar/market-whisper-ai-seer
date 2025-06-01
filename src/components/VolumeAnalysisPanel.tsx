
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { BarChart3, ArrowUp, ArrowDown, RefreshCw, AlertTriangle, Activity } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface VolumeAnalysisPanelProps {
  symbol: string;
}

export const VolumeAnalysisPanel: React.FC<VolumeAnalysisPanelProps> = ({ symbol }) => {
  const { volumeData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const formatVolume = (volume: number) => {
    if (volume >= 1000000000) {
      return `${(volume / 1000000000).toFixed(1)}B`;
    }
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    return `${(volume / 1000).toFixed(0)}K`;
  };

  const handleRefresh = () => {
    fetchAnalysis('volume', true);
  };

  const getVolumeStrengthText = (strength: any): string => {
    console.log('Volume strength data:', strength);
    if (!strength) return 'Unknown';
    if (typeof strength === 'string') return strength;
    if (typeof strength === 'object') {
      // Handle different object structures
      const text = strength.name || strength.type || strength.strength || strength.text || 'Unknown';
      return String(text);
    }
    return String(strength);
  };

  const getVolumeStrengthColor = (strength: any) => {
    const strengthStr = getVolumeStrengthText(strength).toLowerCase();
    
    switch (strengthStr) {
      case 'high':
        return 'text-green-400';
      case 'above average':
        return 'text-blue-400';
      case 'below average':
        return 'text-yellow-400';
      default:
        return 'text-slate-400';
    }
  };

  const getVolumeTrendText = (trend: any): string => {
    console.log('Volume trend data:', trend);
    if (!trend) return 'Unknown';
    if (typeof trend === 'string') return trend;
    if (typeof trend === 'object') {
      // Handle different object structures
      const text = trend.name || trend.type || trend.trend || trend.text || 'Unknown';
      return String(text);
    }
    return String(trend);
  };

  const getVolumeTrendColor = (trend: any) => {
    const trendStr = getVolumeTrendText(trend).toLowerCase();
    return trendStr.includes('above') ? 'text-green-400' : 'text-yellow-400';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Volume Analysis</span>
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
        {volumeData?.dataSources && (
          <DataSourceLabel 
            source={volumeData.dataSources.volume}
            status={volumeData.dataSources.status}
            timestamp={volumeData.timestamp}
            lastUpdated={volumeData.dataSources.lastUpdated}
          />
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-8 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading volume data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : volumeData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{volumeData.error}</p>
            {volumeData.dataSources && (
              <DataSourceLabel 
                source={volumeData.dataSources.volume}
                status={volumeData.dataSources.status}
                className="justify-center mt-4"
                lastUpdated={volumeData.dataSources.lastUpdated}
              />
            )}
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : volumeData ? (
          <div className="space-y-6">
            {/* Volume Overview */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Current Volume</div>
                <div className="text-lg font-bold text-white">
                  {formatVolume(volumeData.currentVolume || 0)}
                </div>
                {volumeData.volumeAnalysis?.strength && (
                  <div className={`flex items-center text-xs ${getVolumeStrengthColor(volumeData.volumeAnalysis.strength)}`}>
                    <Activity className="h-3 w-3 mr-1" />
                    <span>{getVolumeStrengthText(volumeData.volumeAnalysis.strength)}</span>
                  </div>
                )}
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">vs Average</div>
                <div className="text-lg font-bold text-white">
                  {formatVolume(volumeData.averageVolume || 0)}
                </div>
                {volumeData.volumeTrend && (
                  <div className={`flex items-center text-xs ${getVolumeTrendColor(volumeData.volumeTrend)}`}>
                    {getVolumeTrendText(volumeData.volumeTrend).toLowerCase().includes('above') ? 
                      <ArrowUp className="h-3 w-3 mr-1" /> : 
                      <ArrowDown className="h-3 w-3 mr-1" />
                    }
                    <span>{getVolumeTrendText(volumeData.volumeTrend)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Price-Volume Correlation */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium text-sm">Price-Volume Correlation</span>
                <Badge 
                  variant="outline" 
                  className="border-blue-400 text-blue-400"
                >
                  {volumeData.priceVolumeCorrelation ? 
                    (volumeData.priceVolumeCorrelation * 100).toFixed(0) + '%' : 
                    'N/A'}
                </Badge>
              </div>
              <div className="text-xs text-slate-400">
                {Math.abs(volumeData.priceVolumeCorrelation || 0) > 0.3 ? 
                  'Strong correlation between price and volume movements' : 
                  'Weak correlation - price and volume moving independently'}
              </div>
            </div>

            {/* Volume Spikes */}
            {volumeData.volumeSpikes && volumeData.volumeSpikes.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3">Recent Volume Spikes</h4>
                <div className="space-y-2">
                  {volumeData.volumeSpikes.slice(0, 5).map((spike: any, index: number) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="text-sm text-slate-300 w-20">
                        {spike.date ? new Date(spike.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                      </div>
                      <div className="flex-1 bg-slate-700 rounded-full h-6 relative overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                          style={{ width: `${Math.min((spike.ratio || 1) * 20, 100)}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-medium">
                          {formatVolume(spike.volume || 0)}
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 w-12">
                        {spike.ratio ? `${spike.ratio.toFixed(1)}x` : 'N/A'}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-slate-400 mt-2">
                  Spikes show volume 1.5x+ above average
                </div>
              </div>
            )}

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Volume Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {volumeData.summary || 'No analysis summary available'}
              </p>
              {volumeData.dataSources?.dataPoints && (
                <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
                  <span>Based on {volumeData.dataSources.dataPoints} data points</span>
                  <span>Source: {volumeData.dataSources.volume}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No volume analysis data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
