
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, RefreshCw, AlertTriangle, Activity } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface VolumeAnalysisPanelProps {
  symbol: string;
}

export const VolumeAnalysisPanel: React.FC<VolumeAnalysisPanelProps> = ({ symbol }) => {
  const { volumeData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const formatVolume = (volume: any) => {
    const numVolume = Number(volume);
    if (!numVolume || isNaN(numVolume)) return '0';
    if (numVolume >= 1000000000) {
      return `${(numVolume / 1000000000).toFixed(1)}B`;
    }
    if (numVolume >= 1000000) {
      return `${(numVolume / 1000000).toFixed(1)}M`;
    }
    return `${(numVolume / 1000).toFixed(0)}K`;
  };

  const handleRefresh = () => {
    fetchAnalysis('volume', true);
  };

  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      // Handle specific object patterns that might cause rendering issues
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${value.type}: ${value.name} (Strength: ${value.strength})`;
      }
      // For any other object, safely stringify it
      try {
        return JSON.stringify(value);
      } catch {
        return '[Object]';
      }
    }
    return String(value);
  };

  const renderPattern = (pattern: any, index: number) => {
    // Ensure we never render an object directly
    const patternText = safeString(pattern);
    return (
      <div key={index} className="p-2 bg-slate-700/30 rounded text-sm text-slate-300">
        {patternText}
      </div>
    );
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
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : volumeData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{safeString(volumeData.error)}</p>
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
                  {formatVolume(volumeData.currentVolume)}
                </div>
                <div className="flex items-center text-xs text-blue-400">
                  <Activity className="h-3 w-3 mr-1" />
                  <span>Active</span>
                </div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">vs Average</div>
                <div className="text-lg font-bold text-white">
                  {formatVolume(volumeData.averageVolume)}
                </div>
                <div className="flex items-center text-xs text-green-400">
                  <span>Normal</span>
                </div>
              </div>
            </div>

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Volume Analysis Summary</h4>
              <p className="text-sm text-slate-300">
                {safeString(volumeData.summary) || 'Volume analysis shows normal trading activity patterns'}
              </p>
            </div>

            {/* Volume Patterns */}
            {volumeData.patterns && Array.isArray(volumeData.patterns) && volumeData.patterns.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-white font-medium">Volume Patterns</h4>
                {volumeData.patterns.map((pattern: any, index: number) => 
                  renderPattern(pattern, index)
                )}
              </div>
            )}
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
