
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Newspaper, TrendingUp, TrendingDown, Calendar, RefreshCw, AlertTriangle, ExternalLink } from 'lucide-react';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';

interface NewsAnalysisPanelProps {
  symbol: string;
  detailed?: boolean;
}

export const NewsAnalysisPanel: React.FC<NewsAnalysisPanelProps> = ({
  symbol,
  detailed = false
}) => {
  const { sentimentData, loading, error, fetchAnalysis } = useStockAnalysis(symbol);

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
      if (value && (value.headline || value.title)) {
        return safeString(value.headline || value.title);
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

  const getSentimentColor = (sentiment: any) => {
    if (!sentiment) return 'text-slate-400';
    
    const sentimentStr = safeString(sentiment).toLowerCase();
    if (sentimentStr.includes('positive') || sentimentStr === 'bullish') return 'text-green-400';
    if (sentimentStr.includes('negative') || sentimentStr === 'bearish') return 'text-red-400';
    return 'text-yellow-400';
  };

  const getSentimentIcon = (sentiment: any) => {
    if (!sentiment) return <Calendar className="h-4 w-4" />;
    
    const sentimentStr = safeString(sentiment).toLowerCase();
    if (sentimentStr.includes('positive') || sentimentStr === 'bullish') return <TrendingUp className="h-4 w-4" />;
    if (sentimentStr.includes('negative') || sentimentStr === 'bearish') return <TrendingDown className="h-4 w-4" />;
    return <Calendar className="h-4 w-4" />;
  };

  const handleRefresh = () => {
    fetchAnalysis('sentiment', true);
  };

  const formatSentimentScore = (score: any) => {
    const numScore = Number(score);
    if (!score || isNaN(numScore)) return 'N/A';
    return `${(numScore * 100).toFixed(0)}%`;
  };

  const formatDate = (dateStr: any) => {
    if (!dateStr) return 'Recent';
    try {
      return new Date(safeString(dateStr)).toLocaleDateString();
    } catch {
      return 'Recent';
    }
  };

  const getSentimentText = (sentiment: any) => {
    if (!sentiment) return 'Neutral';
    const sentimentStr = safeString(sentiment);
    if (typeof sentimentStr === 'string') return sentimentStr.charAt(0).toUpperCase() + sentimentStr.slice(1);
    return 'Neutral';
  };

  // Safe rendering for articles
  const renderArticle = (article: any, index: number) => {
    const headline = safeString(article?.headline || article?.title || 'News Article');
    const source = safeString(article?.source || 'Unknown');
    const url = safeString(article?.url || '');
    const sentiment = article?.sentiment;
    const publishedAt = article?.publishedAt;

    return (
      <div key={index} className="border border-slate-700 rounded-lg p-3 hover:bg-slate-700/20 transition-colors">
        <div className="flex items-start justify-between mb-2">
          <h5 className="text-white font-medium text-sm leading-tight flex-1 line-clamp-2">
            {headline}
          </h5>
          <div className={`ml-2 flex-shrink-0 ${getSentimentColor(sentiment)}`}>
            {getSentimentIcon(sentiment)}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500">{source}</span>
            {url && (
              <a 
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 flex items-center space-x-1"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className={getSentimentColor(sentiment)}>
              {getSentimentText(sentiment)}
            </span>
            <span className="text-slate-500">
              {formatDate(publishedAt)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Newspaper className="h-5 w-5" />
            <span>News Analysis</span>
            {sentimentData && !sentimentData.error && (
              <Badge 
                variant="outline" 
                className={`ml-auto ${getSentimentColor(sentimentData.sentiment)} border-current`}
              >
                {getSentimentText(sentimentData.sentiment)}
              </Badge>
            )}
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
                <div className="h-3 bg-slate-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-400">Error loading news data</p>
            <p className="text-sm text-slate-500">{safeString(error)}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : sentimentData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400 mb-4">{safeString(sentimentData.error)}</p>
            <div className="bg-slate-700/30 rounded-lg p-4 mb-4">
              <h4 className="text-white font-medium mb-2">Limited News Analysis</h4>
              <p className="text-sm text-slate-300 mb-3">
                News sentiment analysis is running with limited data sources. 
                For enhanced analysis, additional API keys may be required.
              </p>
            </div>
            <Button variant="outline" onClick={handleRefresh}>
              Retry
            </Button>
          </div>
        ) : sentimentData ? (
          <div className="space-y-4">
            {/* Overall Sentiment Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Overall Sentiment</span>
                <div className={`flex items-center space-x-1 ${getSentimentColor(sentimentData.sentiment)}`}>
                  {getSentimentIcon(sentimentData.sentiment)}
                  <span className="font-medium">
                    {getSentimentText(sentimentData.sentiment)}
                  </span>
                </div>
              </div>
              {sentimentData.confidence && (
                <div className="text-sm text-slate-400">
                  Confidence: {formatSentimentScore(sentimentData.confidence)}
                </div>
              )}
              {sentimentData.summary && (
                <p className="text-sm text-slate-300 mt-2">{safeString(sentimentData.summary)}</p>
              )}
            </div>

            {/* Recent Articles */}
            {sentimentData.articles && Array.isArray(sentimentData.articles) && sentimentData.articles.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Recent News Articles</h4>
                {sentimentData.articles.slice(0, detailed ? 10 : 5).map((article: any, index: number) => 
                  renderArticle(article, index)
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No news analysis data available</p>
            <p className="text-sm">Click refresh to load news sentiment analysis</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
