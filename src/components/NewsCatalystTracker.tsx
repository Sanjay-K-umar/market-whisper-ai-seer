
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';

interface CatalystEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  importance: 'high' | 'medium' | 'low';
  type: 'earnings' | 'fda' | 'merger' | 'dividend' | 'product' | 'regulatory' | 'other';
  source: string;
  url?: string;
  confidence: number;
  isUpcoming: boolean;
}

interface NewsCatalystTrackerProps {
  symbol: string;
  companyName?: string;
}

export const NewsCatalystTracker: React.FC<NewsCatalystTrackerProps> = ({ 
  symbol, 
  companyName 
}) => {
  const [catalysts, setCatalysts] = useState<CatalystEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Safe string conversion helper
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      // Handle specific object patterns that might cause rendering issues
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${safeString(value.type)}: ${safeString(value.name)} (${safeString(value.strength)})`;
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

  const catalystKeywords = {
    high: [
      'pdufa', 'pdufa date', 'fda approval', 'fda decision',
      'merger', 'acquisition', 'buyout', 'takeover',
      'earnings', 'earnings report', 'quarterly results',
      'dividend announcement', 'stock split', 'spinoff'
    ],
    medium: [
      'product launch', 'new product', 'partnership',
      'clinical trial', 'phase 3', 'phase ii', 'phase iii',
      'regulatory approval', 'patent', 'lawsuit settlement',
      'conference call', 'investor day', 'guidance'
    ],
    low: [
      'analyst upgrade', 'analyst downgrade', 'price target',
      'insider trading', 'share buyback', 'debt refinancing',
      'management change', 'board appointment'
    ]
  };

  const extractDateFromText = (text: string): Date | null => {
    // Common date patterns
    const datePatterns = [
      /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/g, // MM/DD/YYYY or MM-DD-YYYY
      /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/g, // YYYY/MM/DD or YYYY-MM-DD
      /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{1,2}),?\s+(\d{4})/gi,
      /(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{4})/gi,
      /q[1-4]\s+(\d{4})/gi, // Q1 2024, Q2 2025, etc.
    ];

    for (const pattern of datePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        try {
          const dateStr = matches[0];
          const date = new Date(dateStr);
          if (!isNaN(date.getTime()) && date > new Date('2020-01-01')) {
            return date;
          }
        } catch (e) {
          continue;
        }
      }
    }

    // Look for relative dates
    const relativePatterns = [
      /next\s+(week|month|quarter)/gi,
      /in\s+(\d+)\s+(days?|weeks?|months?)/gi,
      /(this|next)\s+(monday|tuesday|wednesday|thursday|friday)/gi
    ];

    const today = new Date();
    for (const pattern of relativePatterns) {
      const match = text.match(pattern);
      if (match) {
        // Simple estimation for relative dates
        if (match[0].includes('next week')) {
          return new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        }
        if (match[0].includes('next month')) {
          return new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        }
        if (match[0].includes('next quarter')) {
          return new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
        }
      }
    }

    return null;
  };

  const categorizeImportance = (text: string): 'high' | 'medium' | 'low' => {
    const lowerText = text.toLowerCase();
    
    for (const keyword of catalystKeywords.high) {
      if (lowerText.includes(keyword.toLowerCase())) {
        return 'high';
      }
    }
    
    for (const keyword of catalystKeywords.medium) {
      if (lowerText.includes(keyword.toLowerCase())) {
        return 'medium';
      }
    }
    
    return 'low';
  };

  const getCatalystType = (text: string): CatalystEvent['type'] => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('pdufa') || lowerText.includes('fda')) return 'fda';
    if (lowerText.includes('merger') || lowerText.includes('acquisition')) return 'merger';
    if (lowerText.includes('earnings') || lowerText.includes('quarterly')) return 'earnings';
    if (lowerText.includes('dividend')) return 'dividend';
    if (lowerText.includes('product') || lowerText.includes('launch')) return 'product';
    if (lowerText.includes('regulatory') || lowerText.includes('approval')) return 'regulatory';
    
    return 'other';
  };

  const fetchTradingViewNews = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate news data since we can't directly access TradingView widget data
      // In a real implementation, this would scrape or use APIs
      const mockNewsData = [
        {
          title: `${symbol} Q4 2024 Earnings Report Expected December 15, 2024`,
          description: `${companyName || symbol} is scheduled to report quarterly earnings on December 15, 2024`,
          publishedAt: '2024-11-15',
          source: 'Financial News'
        },
        {
          title: `FDA PDUFA Date Set for ${symbol} Drug Approval - January 2025`,
          description: `Regulatory decision expected in Q1 2025 for new drug application`,
          publishedAt: '2024-11-10',
          source: 'BioPharma Today'
        },
        {
          title: `${symbol} Announces Strategic Partnership with Major Tech Company`,
          description: `New collaboration expected to drive growth in 2025`,
          publishedAt: '2024-11-08',
          source: 'Tech Wire'
        }
      ];

      const processedCatalysts: CatalystEvent[] = [];
      
      mockNewsData.forEach((article, index) => {
        const fullText = `${safeString(article.title)} ${safeString(article.description)}`;
        const extractedDate = extractDateFromText(fullText);
        const isUpcoming = extractedDate ? extractedDate > new Date() : false;
        
        // Only process if it's upcoming or has catalyst keywords
        const importance = categorizeImportance(fullText);
        if (isUpcoming || importance !== 'low') {
          processedCatalysts.push({
            id: `catalyst-${index}`,
            title: safeString(article.title),
            date: extractedDate ? extractedDate.toISOString().split('T')[0] : safeString(article.publishedAt),
            description: safeString(article.description),
            importance,
            type: getCatalystType(fullText),
            source: safeString(article.source),
            confidence: isUpcoming ? 0.8 : 0.6,
            isUpcoming
          });
        }
      });

      // Sort by importance and date
      processedCatalysts.sort((a, b) => {
        const importanceOrder = { high: 3, medium: 2, low: 1 };
        if (importanceOrder[a.importance] !== importanceOrder[b.importance]) {
          return importanceOrder[b.importance] - importanceOrder[a.importance];
        }
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });

      setCatalysts(processedCatalysts);
      
    } catch (err) {
      console.error('Error fetching catalyst data:', err);
      setError('Failed to fetch catalyst information');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchTradingViewNews();
    }
  }, [symbol]);

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'earnings': return '📊';
      case 'fda': return '🏥';
      case 'merger': return '🤝';
      case 'dividend': return '💰';
      case 'product': return '🚀';
      case 'regulatory': return '⚖️';
      default: return '📈';
    }
  };

  const renderCatalyst = (catalyst: CatalystEvent) => {
    return (
      <div 
        key={catalyst.id} 
        className={`border rounded-lg p-4 ${catalyst.isUpcoming ? 'border-blue-500/30 bg-blue-500/5' : 'border-slate-600'}`}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{getTypeIcon(catalyst.type)}</span>
            <Badge 
              variant="outline" 
              className={`text-xs ${getImportanceColor(catalyst.importance)}`}
            >
              {catalyst.importance.toUpperCase()}
            </Badge>
            {catalyst.isUpcoming && (
              <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
                UPCOMING
              </Badge>
            )}
          </div>
          <div className="text-xs text-slate-400">
            {new Date(catalyst.date).toLocaleDateString()}
          </div>
        </div>
        
        <h4 className="text-white font-medium text-sm mb-2 line-clamp-2">
          {catalyst.title}
        </h4>
        
        <p className="text-slate-300 text-xs mb-3 line-clamp-2">
          {catalyst.description}
        </p>
        
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500">Source: {catalyst.source}</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-500">
              Confidence: {(catalyst.confidence * 100).toFixed(0)}%
            </span>
          </div>
          {catalyst.url && (
            <a 
              href={catalyst.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 flex items-center space-x-1"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Upcoming Catalysts</span>
            <Badge variant="outline" className="text-xs">
              {catalysts.filter(c => c.isUpcoming).length} upcoming
            </Badge>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={fetchTradingViewNews}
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
                <div className="h-3 bg-slate-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading catalyst data</p>
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={fetchTradingViewNews} className="mt-4">
              Retry
            </Button>
          </div>
        ) : catalysts.length > 0 ? (
          <div className="space-y-4">
            {catalysts.map(renderCatalyst)}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No upcoming catalysts identified</p>
            <p className="text-sm">Check back for updates on potential market moving events</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
