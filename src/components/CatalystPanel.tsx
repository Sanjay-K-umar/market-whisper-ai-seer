import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, AlertCircle, RefreshCw, Star, TrendingUp, Building2, DollarSign, FileText } from 'lucide-react';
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
      case 'high': return 'border-red-400 text-red-400 bg-red-400/10';
      case 'medium': return 'border-yellow-400 text-yellow-400 bg-yellow-400/10';
      case 'low': return 'border-green-400 text-green-400 bg-green-400/10';
      default: return 'border-slate-400 text-slate-400 bg-slate-400/10';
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

  const getEventIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'earnings': return <TrendingUp className="h-3 w-3" />;
      case 'dividend': return <DollarSign className="h-3 w-3" />;
      case 'regulatory': 
      case 'clinical': return <Building2 className="h-3 w-3" />;
      case 'corporate_action': return <FileText className="h-3 w-3" />;
      default: return <Star className="h-3 w-3" />;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'earnings': return 'bg-blue-500/20 text-blue-400';
      case 'dividend': return 'bg-green-500/20 text-green-400';
      case 'regulatory': 
      case 'clinical': return 'bg-purple-500/20 text-purple-400';
      case 'corporate_action': return 'bg-orange-500/20 text-orange-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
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
            {catalystData.totalEvents && <span> • {catalystData.totalEvents} events found</span>}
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
              Retry Analysis
            </Button>
          </div>
        ) : catalystData ? (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Next Earnings</div>
                <div className="text-lg font-bold text-white">
                  {catalystData.nextEarnings || 'TBD'}
                </div>
                <div className="text-xs text-slate-400">Estimated</div>
              </div>
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="text-sm text-slate-400">Ex-Dividend</div>
                <div className="text-lg font-bold text-white">
                  {catalystData.exDividend || 'N/A'}
                </div>
                <div className="text-xs text-slate-400">Date</div>
              </div>
            </div>

            {/* Upcoming Events */}
            {catalystData.upcomingEvents && catalystData.upcomingEvents.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3 flex items-center">
                  <Star className="h-4 w-4 mr-2" />
                  Key Upcoming Events ({catalystData.upcomingEvents.length})
                </h4>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {catalystData.upcomingEvents.map((event: any, index: number) => {
                    const daysUntil = getDaysUntil(event.date);
                    const isUrgent = daysUntil <= 7;
                    const isSoon = daysUntil <= 30;
                    
                    return (
                      <div key={index} className={`p-4 rounded-lg border transition-all hover:bg-slate-700/20 ${
                        isUrgent ? 'border-red-400/50 bg-red-400/5' : 
                        isSoon ? 'border-yellow-400/50 bg-yellow-400/5' : 
                        'border-slate-600/50 bg-slate-700/30'
                      }`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              {getEventIcon(event.type)}
                              <h5 className="text-white font-medium">{event.title}</h5>
                              {event.type && (
                                <Badge variant="outline" className={`text-xs ${getEventTypeColor(event.type)}`}>
                                  {event.type}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-slate-300 mb-2 leading-relaxed">{event.description}</p>
                            <div className="flex items-center space-x-4 text-xs text-slate-500">
                              <span>Source: {event.source}</span>
                              {event.url && (
                                <a 
                                  href={event.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:text-blue-300 underline"
                                >
                                  Read more
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="ml-3 space-y-2 text-right">
                            <Badge 
                              variant="outline" 
                              className={getImpactColor(event.impact)}
                            >
                              {event.impact?.toUpperCase()} Impact
                            </Badge>
                            {event.confidence && (
                              <div className={`text-xs font-medium ${getConfidenceColor(event.confidence)}`}>
                                {(event.confidence * 100).toFixed(0)}% confidence
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">{new Date(event.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}</span>
                          <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                            daysUntil === 0 ? 'bg-red-500 text-white' : 
                            daysUntil === 1 ? 'bg-orange-500 text-white' : 
                            daysUntil <= 7 ? 'bg-yellow-500 text-black' :
                            daysUntil <= 30 ? 'bg-blue-500 text-white' : 
                            'bg-slate-500 text-white'
                          }`}>
                            {daysUntil === 0 ? 'TODAY' : 
                             daysUntil === 1 ? 'TOMORROW' : 
                             daysUntil > 0 ? `${daysUntil} DAYS` : 
                             `${Math.abs(daysUntil)} DAYS AGO`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Analysis Summary */}
            <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
              <h4 className="text-white font-medium mb-2 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Catalyst Impact Analysis
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {catalystData.summary || 'Monitor upcoming events for potential volatility and trading opportunities.'}
              </p>
            </div>

            {/* No Events Notice */}
            {(!catalystData.upcomingEvents || catalystData.upcomingEvents.length === 0) && (
              <div className="border border-blue-500/30 rounded-lg p-4 bg-blue-500/5">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-400 font-medium">No Immediate Catalysts Identified</span>
                </div>
                <p className="text-sm text-slate-300 mb-2">
                  Enhanced catalyst analysis using multiple data sources found no major upcoming events.
                </p>
                <p className="text-xs text-slate-400">
                  Check back regularly as new events are identified from financial calendars and news analysis.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No catalyst data available</p>
            <p className="text-sm">Click refresh to analyze events</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
