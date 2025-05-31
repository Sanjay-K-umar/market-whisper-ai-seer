
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataSourceLabel } from "@/components/ui/data-source-label";
import { Newspaper, TrendingUp, TrendingDown, Calendar, RefreshCw, AlertTriangle } from 'lucide-react';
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

  const getSentimentColor = (sentiment: string | number) => {
    if (typeof sentiment === 'number') {
      if (sentiment > 0.6) return 'text-green-400';
      if (sentiment < 0.4) return 'text-red-400';
      return 'text-yellow-400';
    }
    if (sentiment === 'positive') return 'text-green-400';
    if (sentiment === 'negative') return 'text-red-400';
    return 'text-yellow-400';
  };

  const getSentimentIcon = (sentiment: string | number) => {
    if (typeof sentiment === 'number') {
      if (sentiment > 0.6) return <TrendingUp className="h-4 w-4" />;
      if (sentiment < 0.4) return <TrendingDown className="h-4 w-4" />;
      return <Calendar className="h-4 w-4" />;
    }
    if (sentiment === 'positive') return <TrendingUp className="h-4 w-4" />;
    if (sentiment === 'negative') return <TrendingDown className="h-4 w-4" />;
    return <Calendar className="h-4 w-4" />;
  };

  const handleRefresh = () => {
    fetchAnalysis('sentiment', true);
  };

  const formatSentimentScore = (score: number | undefined) => {
    if (score === undefined || score === null || isNaN(score)) return '0%';
    return `${(score * 100).toFixed(0)}%`;
  };

  const formatDate = (dateStr: string | number) => {
    try {
      if (typeof dateStr === 'number') {
        return new Date(dateStr * 1000).toLocaleDateString();
      }
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return 'Recent';
    }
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
                className={`ml-auto ${getSentimentColor(sentimentData.sentiment || sentimentData.score)} border-current`}
              >
                {sentimentData.sentiment === 'positive' ? 'Positive' : 
                 sentimentData.sentiment === 'negative' ? 'Negative' : 
                 sentimentData.sentiment === 'neutral' ? 'Neutral' :
                 formatSentimentScore(sentimentData.score)}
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
        {sentimentData?.dataSources && (
          <DataSourceLabel 
            source={sentimentData.dataSources.news}
            status={sentimentData.dataSources.status}
            timestamp={sentimentData.timestamp}
          />
        )}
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
            <p className="text-sm text-slate-500">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : sentimentData?.error ? (
          <div className="text-center text-slate-400 py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
            <p className="text-yellow-400">{sentimentData.error}</p>
            {sentimentData.dataSources && (
              <DataSourceLabel 
                source={sentimentData.dataSources.news}
                status={sentimentData.dataSources.status}
                className="justify-center mt-4"
              />
            )}
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Retry
            </Button>
          </div>
        ) : sentimentData ? (
          <div className="space-y-4">
            {/* Overall Sentiment Summary */}
            <div className="p-3 bg-slate-700/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Overall Sentiment</span>
                <div className={`flex items-center space-x-1 ${getSentimentColor(sentimentData.sentiment || sentimentData.score)}`}>
                  {getSentimentIcon(sentimentData.sentiment || sentimentData.score)}
                  <span className="font-medium">
                    {sentimentData.sentiment ? 
                      sentimentData.sentiment.charAt(0).toUpperCase() + sentimentData.sentiment.slice(1) :
                      formatSentimentScore(sentimentData.score)
                    }
                  </span>
                </div>
              </div>
              {sentimentData.confidence !== undefined && (
                <div className="text-sm text-slate-400">
                  Confidence: {(sentimentData.confidence * 100).toFixed(0)}%
                </div>
              )}
              {sentimentData.summary && (
                <p className="text-sm text-slate-300 mt-2">{sentimentData.summary}</p>
              )}
              {sentimentData.dataSources?.articles && (
                <p className="text-xs text-slate-400 mt-2">
                  Based on {sentimentData.dataSources.articles} articles
                </p>
              )}
            </div>

            {/* Recent Articles */}
            {sentimentData.articles && sentimentData.articles.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Recent News Articles</h4>
                {sentimentData.articles.slice(0, detailed ? 10 : 3).map((article, index) => (
                  <div key={index} className="border-b border-slate-700 pb-3 last:border-b-0">
                    <div className="flex items-start justify-between mb-2">
                      <h5 className="text-white font-medium text-sm leading-tight flex-1">
                        {article.headline}
                      </h5>
                      <div className={`ml-2 ${getSentimentColor(article.sentiment)}`}>
                        {getSentimentIcon(article.sentiment)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">{article.source}</span>
                      <div className="flex items-center space-x-2">
                        <span className={getSentimentColor(article.sentiment)}>
                          {typeof article.score === 'number' ? 
                            formatSentimentScore(article.score) : 
                            article.sentiment}
                        </span>
                        <span className="text-slate-500">
                          {article.publishedAt ? 
                            formatDate(article.publishedAt) : 
                            'Recent'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Sentiment Trends */}
            {sentimentData.trends && detailed && (
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <h4 className="text-white font-medium mb-2">Sentiment Trends</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Daily:</span>
                    <span className="text-slate-300 capitalize">{sentimentData.trends.daily}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Weekly:</span>
                    <span className="text-slate-300 capitalize">{sentimentData.trends.weekly}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No news analysis data available</p>
            <p className="text-sm">Click refresh to load data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
