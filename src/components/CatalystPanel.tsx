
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
                  {catalystData.upcomingEvents.slice(0, 5).map((event: any, index: number) => {
                    const daysUntil = getDaysUntil(event.date);
                    return (
                      <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h5 className="text-white font-medium">{event.title}</h5>
                            <p className="text-sm text-slate-300 mt-1">{event.description}</p>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={`ml-2 ${getImpactColor(event.impact)}`}
                          >
                            {event.impact} Impact
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">{event.date}</span>
                          <span className={`font-medium ${daysUntil <= 7 ? 'text-yellow-400' : 'text-slate-400'}`}>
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
