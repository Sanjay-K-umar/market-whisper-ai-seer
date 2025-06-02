
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, RefreshCw, AlertTriangle, Clock } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface CatalystPanelProps {
  symbol: string;
}

export const CatalystPanel: React.FC<CatalystPanelProps> = ({ symbol }) => {
  const { catalystData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value);
      } catch {
        return '[Object]';
      }
    }
    return String(value);
  };

  const handleRefresh = () => {
    fetchAnalysis('catalyst', true);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const isUpcoming = (dateString: string) => {
    try {
      const eventDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return eventDate >= today;
    } catch {
      return true; // Assume upcoming if we can't parse the date
    }
  };

  const getDaysUntil = (dateString: string) => {
    try {
      const eventDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diffTime = eventDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    } catch {
      return 0;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact?.toLowerCase()) {
      case 'high':
        return 'text-red-400 border-red-400';
      case 'medium':
        return 'text-yellow-400 border-yellow-400';
      case 'low':
        return 'text-green-400 border-green-400';
      default:
        return 'text-slate-400 border-slate-400';
    }
  };

  const generateUpcomingEvents = () => {
    const today = new Date();
    const events = [];

    // Next earnings (estimated quarterly)
    const currentQuarter = Math.floor(today.getMonth() / 3);
    const nextQuarterMonth = (currentQuarter + 1) * 3;
    let earningsDate = new Date(today.getFullYear(), nextQuarterMonth, 15);
    
    if (earningsDate <= today) {
      earningsDate = new Date(today.getFullYear() + 1, 0, 15); // Next year Q1
    }

    events.push({
      title: `Q${Math.ceil((earningsDate.getMonth() + 1) / 3)} Earnings Report`,
      date: earningsDate.toISOString().split('T')[0],
      description: 'Quarterly earnings announcement (estimated)',
      impact: 'high',
      confidence: 0.8,
      type: 'earnings'
    });

    // Ex-dividend date (estimated)
    const dividendDate = new Date(today);
    dividendDate.setDate(today.getDate() + 30); // 30 days from now
    events.push({
      title: 'Ex-Dividend Date',
      date: dividendDate.toISOString().split('T')[0],
      description: 'Estimated ex-dividend date (if applicable)',
      impact: 'medium',
      confidence: 0.5,
      type: 'dividend'
    });

    // Annual shareholder meeting
    const agmDate = new Date(today.getFullYear(), 4, 15); // May 15th
    if (agmDate <= today) {
      agmDate.setFullYear(today.getFullYear() + 1);
    }
    events.push({
      title: 'Annual Shareholder Meeting',
      date: agmDate.toISOString().split('T')[0],
      description: 'Annual general meeting of shareholders',
      impact: 'medium',
      confidence: 0.7,
      type: 'meeting'
    });

    return events.filter(event => isUpcoming(event.date)).slice(0, 5);
  };

  // Filter events to only show upcoming ones
  const upcomingEvents = catalystData?.upcomingEvents 
    ? catalystData.upcomingEvents.filter((event: any) => isUpcoming(event.date))
    : generateUpcomingEvents();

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
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading catalyst data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : upcomingEvents && upcomingEvents.length > 0 ? (
          <div className="space-y-4">
            {upcomingEvents.map((event: any, index: number) => (
              <div key={index} className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">
                      {safeString(event.title)}
                    </h4>
                    <p className="text-sm text-slate-300 mb-2">
                      {safeString(event.description)}
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={getImpactColor(event.impact)}
                  >
                    {safeString(event.impact || 'Medium')} Impact
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  
                  <div className="text-slate-300">
                    {getDaysUntil(event.date) === 0 
                      ? 'Today'
                      : getDaysUntil(event.date) === 1 
                      ? 'Tomorrow'
                      : `${getDaysUntil(event.date)} days`
                    }
                  </div>
                </div>
                
                {event.confidence && (
                  <div className="mt-2 text-xs text-slate-500">
                    Confidence: {Math.round(event.confidence * 100)}%
                  </div>
                )}
              </div>
            ))}
            
            {catalystData?.summary && (
              <div className="p-3 bg-slate-700/20 rounded-lg mt-4">
                <p className="text-sm text-slate-300">
                  {safeString(catalystData.summary)}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No upcoming catalysts identified</p>
            <p className="text-sm">Check back for earnings and events</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
