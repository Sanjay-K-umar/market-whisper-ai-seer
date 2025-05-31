
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, AlertCircle, RefreshCw, Star } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface CatalystPanelProps {
  symbol: string;
}

export const CatalystPanel: React.FC<CatalystPanelProps> = ({ symbol }) => {
  const { catalystData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const handleRefresh = () => {
    fetchAnalysis('catalyst', true);
  };

  const getImpactColor = (impact: string) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'border-red-400 text-red-400';
      case 'medium': return 'border-yellow-400 text-yellow-400';
      case 'low': return 'border-green-400 text-green-400';
      default: return 'border-slate-400 text-slate-400';
    }
  };

  const getDaysUntil = (date: string) => {
    const today = new Date();
    const eventDate = new Date(date);
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Upcoming Catalysts</span>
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
        {catalystData?.dataSource && (
          <div className="text-xs text-slate-400">
            Source: {catalystData.dataSource} • Updated: {catalystData.lastUpdated ? new Date(catalystData.lastUpdated).toLocaleString() : 'N/A'}
          </div>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-6 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading catalyst data</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : catalystData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400 mb-4">{catalystData.error}</p>
            <p className="text-sm text-slate-500">{catalystData.summary}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry with News Analysis
            </Button>
          </div>
        ) : catalystData ? (
          <div className="space-y-6">
            {/* Upcoming Events */}
            {catalystData.upcomingEvents && catalystData.upcomingEvents.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Star className="h-4 w-4 mr-2" />
                  Key Events
                </h4>
                <div className="space-y-3">
                  {catalystData.upcomingEvents.slice(0, 6).map((event: any, index: number) => {
                    const daysUntil = getDaysUntil(event.date);
                    return (
                      <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h5 className="text-white font-medium">{event.title}</h5>
                            <p className="text-sm text-slate-300 mt-1">{event.description}</p>
                            {event.source && (
                              <p className="text-xs text-slate-500 mt-1">Source: {event.source}</p>
                            )}
                          </div>
                          <div className="ml-2 space-y-1">
                            <Badge 
                              variant="outline" 
                              className={getImpactColor(event.impact)}
                            >
                              {event.impact} Impact
                            </Badge>
                            {event.confidence && (
                              <div className={`text-xs ${getConfidenceColor(event.confidence)}`}>
                                {(event.confidence * 100).toFixed(0)}% confidence
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">{new Date(event.date).toLocaleDateString()}</span>
                          <span className={`font-medium ${daysUntil <= 7 ? 'text-yellow-400' : daysUntil <= 30 ? 'text-blue-400' : 'text-slate-400'}`}>
                            {daysUntil === 0 ? 'Today' : 
                             daysUntil === 1 ? 'Tomorrow' : 
                             daysUntil > 0 ? `${daysUntil} days` : 
                             `${Math.abs(daysUntil)} days ago`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Earnings & Key Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Next Earnings</div>
                <div className="text-lg font-bold text-white">
                  {catalystData.nextEarnings || 'TBD'}
                </div>
                <div className="text-xs text-slate-400">Expected</div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Ex-Dividend</div>
                <div className="text-lg font-bold text-white">
                  {catalystData.exDividend || 'N/A'}
                </div>
                <div className="text-xs text-slate-400">Date</div>
              </div>
            </div>

            {/* Analysis Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <h4 className="text-white font-medium mb-2">Catalyst Impact Analysis</h4>
              <p className="text-sm text-slate-300">
                {catalystData.summary || 'Monitor upcoming events for potential volatility and trading opportunities.'}
              </p>
            </div>

            {/* Data Quality Notice */}
            {catalystData.upcomingEvents && catalystData.upcomingEvents.length === 0 && (
              <div className="border border-blue-500/30 rounded-lg p-3 bg-blue-500/5">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-400 font-medium">No Immediate Catalysts Found</span>
                </div>
                <p className="text-xs text-slate-300">
                  Check back regularly as new events are identified from news analysis and market data.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No catalyst data available</p>
            <p className="text-sm">Click refresh to load events</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
