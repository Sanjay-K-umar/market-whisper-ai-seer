
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface NewsAnalysisPanelProps {
  symbol: string;
  detailed?: boolean;
}

export const NewsAnalysisPanel: React.FC<NewsAnalysisPanelProps> = ({
  symbol,
  detailed = false
}) => {
  const [newsData, setNewsData] = useState<any[]>([]);
  const [sentimentScore, setSentimentScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate news data fetch
    const fetchNewsData = async () => {
      setLoading(true);
      // Mock data for now - replace with actual API calls
      setTimeout(() => {
        setNewsData([
          {
            title: `${symbol} Reports Strong Q4 Earnings`,
            source: 'Financial Times',
            sentiment: 0.7,
            time: '2 hours ago',
            summary: 'Company exceeds expectations with strong revenue growth'
          },
          {
            title: `Analysts Upgrade ${symbol} Price Target`,
            source: 'MarketWatch',
            sentiment: 0.5,
            time: '4 hours ago',
            summary: 'Multiple analysts raise price targets following earnings'
          },
          {
            title: `${symbol} Announces New Product Launch`,
            source: 'Reuters',
            sentiment: 0.3,
            time: '6 hours ago',
            summary: 'New product expected to drive future growth'
          }
        ]);
        setSentimentScore(0.52);
        setLoading(false);
      }, 1000);
    };

    fetchNewsData();
  }, [symbol]);

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.3) return 'text-green-400';
    if (sentiment < -0.3) return 'text-red-400';
    return 'text-yellow-400';
  };

  const getSentimentIcon = (sentiment: number) => {
    if (sentiment > 0.3) return <TrendingUp className="h-4 w-4" />;
    if (sentiment < -0.3) return <TrendingDown className="h-4 w-4" />;
    return <Calendar className="h-4 w-4" />;
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Newspaper className="h-5 w-5" />
          <span>News Analysis</span>
          <Badge 
            variant="outline" 
            className={`ml-auto ${getSentimentColor(sentimentScore)} border-current`}
          >
            Sentiment: {(sentimentScore * 100).toFixed(0)}%
          </Badge>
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
        ) : (
          <div className="space-y-4">
            {newsData.map((news, index) => (
              <div key={index} className="border-b border-slate-700 pb-3 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-white font-medium text-sm leading-tight flex-1">
                    {news.title}
                  </h4>
                  <div className={`ml-2 ${getSentimentColor(news.sentiment)}`}>
                    {getSentimentIcon(news.sentiment)}
                  </div>
                </div>
                <p className="text-slate-400 text-xs mb-2">{news.summary}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{news.source}</span>
                  <span className="text-slate-500">{news.time}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
