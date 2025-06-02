import { StockSearchWidget } from "@/components/StockSearchWidget";
import { TechnicalAnalysisPanel } from "@/components/TechnicalAnalysisPanel";
import { NewsAnalysisPanel } from "@/components/NewsAnalysisPanel";
import { VolumeAnalysisPanel } from "@/components/VolumeAnalysisPanel";
import { OptionsAnalysisPanel } from "@/components/OptionsAnalysisPanel";
import { PredictionPanel } from "@/components/PredictionPanel";
import { GammaLevelsPanel } from "@/components/GammaLevelsPanel";
import { CatalystPanel } from "@/components/CatalystPanel";
import { TradingRecommendationPanel } from "@/components/TradingRecommendationPanel";
import { WatchlistPanel } from "@/components/WatchlistPanel";
import { TradingViewAdvancedChart } from "@/components/TradingViewAdvancedChart";
import { TradingViewTechnicalAnalysis } from "@/components/TradingViewTechnicalAnalysis";
import { TradingViewMarketOverview } from "@/components/TradingViewMarketOverview";
import { TradingViewHotlists } from "@/components/TradingViewHotlists";
import { TradingViewTimeline } from "@/components/TradingViewTimeline";
import { TradingViewEconomicCalendar } from "@/components/TradingViewEconomicCalendar";
import { TradingViewFundamentals } from "@/components/TradingViewFundamentals";
import { TradingViewCompanyProfile } from "@/components/TradingViewCompanyProfile";
import { TradingViewScreener } from "@/components/TradingViewScreener";
import { NewsCatalystTracker } from "@/components/NewsCatalystTracker";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, TrendingUp, Calendar, Building2, BarChart3, Search, Home, Brain, DollarSign } from "lucide-react";
import { useStockAnalysis } from "@/hooks/useStockAnalysis";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const { refreshAnalysis, loading } = useStockAnalysis(selectedStock);

  const handleStockSelect = (symbol: string) => {
    setSelectedStock(symbol);
  };

  const handleUpdateWatchlist = (newWatchlist: string[]) => {
    setWatchlist(newWatchlist);
  };

  const handleRefreshAll = () => {
    if (selectedStock) {
      refreshAnalysis();
    }
  };

  const handleBackToHome = () => {
    setSelectedStock(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header - Fixed positioning to eliminate gap */}
      <div className="sticky top-0 z-50 border-b border-slate-700 bg-slate-800/95 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {selectedStock && (
                <Button 
                  onClick={handleBackToHome}
                  variant="outline"
                  size="sm"
                  className="border-slate-600 hover:bg-slate-700"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
              )}
              <div>
                <h1 className="text-3xl font-bold text-white">Professional Trading Platform</h1>
                <p className="text-slate-400 mt-1">Advanced AI-powered analysis with comprehensive TradingView integration</p>
              </div>
            </div>
            {selectedStock && (
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm text-slate-400">Analyzing</div>
                  <div className="text-xl font-bold text-white">{selectedStock}</div>
                </div>
                <Button 
                  onClick={handleRefreshAll}
                  disabled={loading}
                  variant="outline"
                  className="border-slate-600 hover:bg-slate-700"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh All
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {!selectedStock ? (
          // Dashboard view when no stock is selected
          <div className="space-y-8">
            {/* Search and Quick Access */}
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-4 space-y-6">
                <StockSearchWidget 
                  selectedStock="" 
                  onStockSelect={handleStockSelect} 
                />
                <WatchlistPanel 
                  watchlist={watchlist}
                  onStockSelect={handleStockSelect}
                  onUpdateWatchlist={handleUpdateWatchlist}
                />
              </div>
              <div className="col-span-12 lg:col-span-8">
                <div className="text-center py-8">
                  <div className="max-w-md mx-auto">
                    <div className="w-24 h-24 mx-auto mb-6 bg-slate-700/50 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-12 h-12 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      Professional Trading Platform
                    </h3>
                    <p className="text-slate-400 mb-6">
                      Search for a stock symbol above to access comprehensive analysis including technical indicators, 
                      fundamentals, news sentiment, options data, and AI-powered predictions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Market Dashboard */}
            <Tabs defaultValue="markets" className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-slate-800/50">
                <TabsTrigger value="markets" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Markets</span>
                </TabsTrigger>
                <TabsTrigger value="hotlists" className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4" />
                  <span>Hot Lists</span>
                </TabsTrigger>
                <TabsTrigger value="news" className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>News</span>
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Economic</span>
                </TabsTrigger>
                <TabsTrigger value="screener" className="flex items-center space-x-2">
                  <Search className="h-4 w-4" />
                  <span>Screener</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="markets" className="mt-6">
                <TradingViewMarketOverview width={800} height={600} />
              </TabsContent>

              <TabsContent value="hotlists" className="mt-6">
                <TradingViewHotlists width={800} height={600} />
              </TabsContent>

              <TabsContent value="news" className="mt-6">
                <TradingViewTimeline width={800} height={600} />
              </TabsContent>

              <TabsContent value="calendar" className="mt-6">
                <TradingViewEconomicCalendar width={800} height={600} />
              </TabsContent>

              <TabsContent value="screener" className="mt-6">
                <TradingViewScreener width="100%" height={600} />
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          // Stock analysis view
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column - Search and Controls */}
            <div className="col-span-12 lg:col-span-3 space-y-6">
              <StockSearchWidget 
                selectedStock={selectedStock || ''} 
                onStockSelect={handleStockSelect} 
              />
              <WatchlistPanel 
                watchlist={watchlist}
                onStockSelect={handleStockSelect}
                onUpdateWatchlist={handleUpdateWatchlist}
              />
              
              {/* Company Profile Card */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center space-x-2">
                    <Building2 className="h-5 w-5" />
                    <span>Company Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <TradingViewCompanyProfile 
                    symbol={selectedStock}
                    width={350}
                    height={400}
                    theme="dark"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="col-span-12 lg:col-span-9">
              <div className="space-y-6">
                {/* Main Chart - Full Width */}
                <div className="w-full">
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5" />
                        <span>Advanced Chart</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                      <TradingViewAdvancedChart 
                        symbol={selectedStock} 
                        height={600}
                        theme="dark"
                        width="100%"
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Technical Analysis and Fundamentals Row */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2">
                    <TechnicalAnalysisPanel symbol={selectedStock} />
                  </div>
                  <div className="space-y-4">
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-white text-sm flex items-center space-x-2">
                          <BarChart3 className="h-4 w-4" />
                          <span>Technical Summary</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-2">
                        <TradingViewTechnicalAnalysis 
                          symbol={selectedStock}
                          width="100%"
                          height={240}
                          theme="dark"
                        />
                      </CardContent>
                    </Card>
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-white text-sm flex items-center space-x-2">
                          <DollarSign className="h-4 w-4" />
                          <span>Fundamentals</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-2">
                        <TradingViewFundamentals 
                          symbol={selectedStock}
                          width="100%"
                          height={240}
                          theme="dark"
                        />
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Analysis Panels */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <OptionsAnalysisPanel symbol={selectedStock} />
                  <NewsAnalysisPanel symbol={selectedStock} />
                  <VolumeAnalysisPanel symbol={selectedStock} />
                  <NewsCatalystTracker symbol={selectedStock} />
                  <GammaLevelsPanel symbol={selectedStock} />
                  <CatalystPanel symbol={selectedStock} />
                  <PredictionPanel symbol={selectedStock} />
                  <TradingRecommendationPanel symbol={selectedStock} />
                </div>

                {/* AI Analysis Panel */}
                <AIAnalysisPanel symbol={selectedStock} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// AI Analysis Panel Component with safe object handling
const AIAnalysisPanel = ({ symbol }: { symbol: string }) => {
  const { technicalData, sentimentData, optionsData, volumeData, loading } = useStockAnalysis(symbol);
  
  // Enhanced safe string conversion helper that handles nested objects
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

  const safeNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };
  
  const generateAIInsights = () => {
    if (!technicalData && !sentimentData && !volumeData) return "Loading comprehensive analysis...";
    
    let insights = `🤖 AI Comprehensive Analysis for ${symbol}:\n\n`;
    
    // Technical insights
    if (technicalData && !technicalData.error) {
      const indicators = technicalData.indicators || {};
      insights += `📊 Technical Signals:\n`;
      
      const rsi = safeNumber(indicators.rsi);
      const currentPrice = safeNumber(indicators.currentPrice);
      const sma20 = safeNumber(indicators.sma20);
      const volumeRatio = safeNumber(indicators.volumeRatio);
      
      if (rsi > 70) {
        insights += `• Overbought territory (RSI: ${rsi.toFixed(1)}) - potential pullback\n`;
      } else if (rsi < 30) {
        insights += `• Oversold conditions (RSI: ${rsi.toFixed(1)}) - potential bounce\n`;
      }
      
      if (currentPrice && sma20) {
        const priceVsSMA = ((currentPrice - sma20) / sma20 * 100);
        insights += `• Price ${priceVsSMA > 0 ? 'above' : 'below'} 20-day average by ${Math.abs(priceVsSMA).toFixed(2)}%\n`;
      }
      
      insights += `• Volume is ${volumeRatio > 1.2 ? 'elevated' : 'normal'} (${volumeRatio.toFixed(2)}x average)\n\n`;
    }
    
    // Sentiment insights
    if (sentimentData && !sentimentData.error) {
      insights += `📰 News Sentiment:\n`;
      insights += `• Overall sentiment: ${safeString(sentimentData.sentiment).toUpperCase() || 'NEUTRAL'}\n`;
      if (sentimentData.articles && Array.isArray(sentimentData.articles)) {
        insights += `• Based on ${sentimentData.articles.length} recent articles\n`;
      }
      const sentiment = safeString(sentimentData.sentiment);
      insights += `• Market narrative appears ${sentiment === 'positive' ? 'supportive' : sentiment === 'negative' ? 'concerning' : 'neutral'}\n\n`;
    }
    
    // Volume insights
    if (volumeData && !volumeData.error) {
      insights += `📈 Volume Analysis:\n`;
      const currentVolume = safeNumber(volumeData.currentVolume);
      insights += `• Current volume: ${(currentVolume / 1000000).toFixed(1)}M\n`;
      insights += `• Volume strength: ${safeString(volumeData.volumeAnalysis?.strength) || 'Normal'}\n`;
      if (volumeData.volumeSpikes && Array.isArray(volumeData.volumeSpikes) && volumeData.volumeSpikes.length > 0) {
        insights += `• Recent volume spikes detected (${volumeData.volumeSpikes.length})\n`;
      }
      insights += `\n`;
    }
    
    // Overall recommendation
    insights += `💡 AI Recommendation:\n`;
    const bullishSignals = [];
    const bearishSignals = [];
    
    if (technicalData?.indicators) {
      const rsi = safeNumber(technicalData.indicators.rsi);
      const currentPrice = safeNumber(technicalData.indicators.currentPrice);
      const sma20 = safeNumber(technicalData.indicators.sma20);
      const volumeRatio = safeNumber(technicalData.indicators.volumeRatio);
      
      if (rsi < 35) bullishSignals.push('Oversold RSI');
      if (rsi > 65) bearishSignals.push('Overbought RSI');
      if (currentPrice > sma20) bullishSignals.push('Above SMA20');
      if (volumeRatio > 1.3) bullishSignals.push('High volume');
    }
    
    const sentiment = safeString(sentimentData?.sentiment);
    if (sentiment === 'positive') bullishSignals.push('Positive news');
    if (sentiment === 'negative') bearishSignals.push('Negative news');
    
    if (bullishSignals.length > bearishSignals.length) {
      insights += `• BULLISH bias detected (${bullishSignals.join(', ')})\n`;
      insights += `• Consider monitoring for entry opportunities with proper risk management`;
    } else if (bearishSignals.length > bullishSignals.length) {
      insights += `• BEARISH bias detected (${bearishSignals.join(', ')})\n`;
      insights += `• Exercise caution and consider defensive positioning`;
    } else {
      insights += `• NEUTRAL stance recommended\n`;
      insights += `• Mixed signals suggest waiting for clearer directional confirmation`;
    }
    
    return insights;
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Brain className="h-5 w-5" />
          <span>AI Comprehensive Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-2"></div>
              <div className="h-4 bg-slate-700 rounded mb-2"></div>
              <div className="h-4 bg-slate-700 rounded w-3/4"></div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-700/30 rounded-lg p-4">
            <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono leading-relaxed">
              {generateAIInsights()}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Index;
