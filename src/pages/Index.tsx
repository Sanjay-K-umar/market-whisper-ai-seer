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
import { AITradingAssistant } from "@/components/AITradingAssistant";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, TrendingUp, Calendar, Building2, BarChart3, Search, Home, Brain, DollarSign } from "lucide-react";
import { useStockAnalysis } from "@/hooks/useStockAnalysis";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const { refreshAnalysis, loading } = useStockAnalysis(selectedStock);

  // Initialize real-time chart analysis
  useEffect(() => {
    // Import and initialize the real-time chart analysis
    import('@/services/realTimeChartAnalysis').then(({ realTimeChartAnalysis }) => {
      console.log('Real-time chart analysis initialized');
    });
  }, []);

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
                <p className="text-slate-400 mt-1">Advanced AI-powered analysis with real-time chart data extraction</p>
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
                      Search for a stock symbol above to access comprehensive analysis with real-time chart data extraction, 
                      technical indicators, fundamentals, news sentiment, options data, and AI-powered predictions.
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
          // Stock analysis view with AI Trading Assistant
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
                    <Building2 className="h-5 w-5 text-blue-400" />
                    <span>Company Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2">
                  <TradingViewCompanyProfile 
                    symbol={selectedStock}
                    width={350}
                    height={500}
                    theme="dark"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Main Content with enhanced chart and AI assistant */}
            <div className="col-span-12 lg:col-span-9">
              <div className="space-y-6">
                {/* Main Chart - Enhanced with Larger Default Height */}
                <div className="w-full">
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-white flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-blue-400" />
                        <span>Advanced Trading Chart - Real-Time Data Source</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                      <TradingViewAdvancedChart 
                        symbol={selectedStock} 
                        height={1200}
                        theme="dark"
                        width="100%"
                        adjustableHeight={true}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* AI Trading Assistant - Featured prominently */}
                <AITradingAssistant symbol={selectedStock} />

                {/* Technical Analysis and Supporting Widgets Row */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2">
                    <TechnicalAnalysisPanel symbol={selectedStock} />
                  </div>
                  <div className="space-y-6">
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-white text-sm flex items-center space-x-2">
                          <BarChart3 className="h-4 w-4 text-green-400" />
                          <span>Technical Summary</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-2">
                        <TradingViewTechnicalAnalysis 
                          symbol={selectedStock}
                          width={350}
                          height={400}
                          theme="dark"
                        />
                      </CardContent>
                    </Card>
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-white text-sm flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-yellow-400" />
                          <span>Fundamentals</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-2">
                        <TradingViewFundamentals 
                          symbol={selectedStock}
                          width={350}
                          height={400}
                          theme="dark"
                        />
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Enhanced Analysis Panels Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* Options and Trading Recommendations */}
                  <OptionsAnalysisPanel symbol={selectedStock} />
                  <TradingRecommendationPanel symbol={selectedStock} />
                  
                  {/* News and Predictions */}
                  <NewsAnalysisPanel symbol={selectedStock} />
                  <PredictionPanel symbol={selectedStock} />
                  
                  {/* Volume and Gamma */}
                  <VolumeAnalysisPanel symbol={selectedStock} />
                  <GammaLevelsPanel symbol={selectedStock} />
                  
                  {/* Catalysts and News Tracker */}
                  <CatalystPanel symbol={selectedStock} />
                  <NewsCatalystTracker symbol={selectedStock} />
                </div>

                {/* AI Comprehensive Analysis Panel */}
                <AIAnalysisPanel symbol={selectedStock} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced AI Analysis Panel Component
const AIAnalysisPanel = ({ symbol }: { symbol: string }) => {
  const { technicalData, sentimentData, optionsData, volumeData, predictionData, tradingData, loading } = useStockAnalysis(symbol);
  
  // Enhanced safe string conversion helper
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'object') {
      if (value && typeof value === 'object' && value.type && value.name && value.strength) {
        return `${safeString(value.type)}: ${safeString(value.name)} (${safeString(value.strength)})`;
      }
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
  
  const generateComprehensiveAIAnalysis = () => {
    if (!technicalData && !sentimentData && !volumeData && !optionsData) return "Loading comprehensive analysis...";
    
    let analysis = `🤖 AI COMPREHENSIVE TRADING ANALYSIS FOR ${symbol}\n\n`;
    
    // Technical Analysis Summary
    if (technicalData && !technicalData.error) {
      const indicators = technicalData.indicators || {};
      analysis += `📊 TECHNICAL ANALYSIS:\n`;
      
      const rsi = safeNumber(indicators.rsi);
      const currentPrice = safeNumber(indicators.currentPrice || technicalData.currentPrice);
      const sma20 = safeNumber(indicators.sma20);
      const sma50 = safeNumber(indicators.sma50);
      const macd = safeNumber(indicators.macd);
      const volumeRatio = safeNumber(indicators.volumeRatio);
      
      // Price action analysis
      if (currentPrice && sma20 && sma50) {
        const priceVsSMA20 = ((currentPrice - sma20) / sma20 * 100);
        const priceVsSMA50 = ((currentPrice - sma50) / sma50 * 100);
        analysis += `• Current Price: $${currentPrice.toFixed(2)}\n`;
        analysis += `• Price vs SMA20: ${priceVsSMA20 > 0 ? '+' : ''}${priceVsSMA20.toFixed(2)}% (${priceVsSMA20 > 0 ? 'Bullish' : 'Bearish'})\n`;
        analysis += `• Price vs SMA50: ${priceVsSMA50 > 0 ? '+' : ''}${priceVsSMA50.toFixed(2)}% (${priceVsSMA50 > 0 ? 'Bullish' : 'Bearish'})\n`;
      }
      
      // Momentum indicators
      if (rsi > 0) {
        if (rsi > 70) analysis += `• RSI: ${rsi.toFixed(1)} - OVERBOUGHT (Potential reversal)\n`;
        else if (rsi < 30) analysis += `• RSI: ${rsi.toFixed(1)} - OVERSOLD (Potential bounce)\n`;
        else analysis += `• RSI: ${rsi.toFixed(1)} - Neutral momentum\n`;
      }
      
      if (macd !== 0) {
        analysis += `• MACD: ${macd.toFixed(3)} (${macd > 0 ? 'Bullish momentum' : 'Bearish momentum'})\n`;
      }
      
      analysis += `• Volume Activity: ${volumeRatio > 1.5 ? 'HIGH' : volumeRatio > 1.2 ? 'ELEVATED' : 'NORMAL'} (${volumeRatio.toFixed(2)}x avg)\n\n`;
    }
    
    // Options Flow Analysis
    if (optionsData && !optionsData.error) {
      analysis += `💰 OPTIONS FLOW ANALYSIS:\n`;
      const putCallRatio = safeNumber(optionsData.putCallRatio);
      const totalCallVolume = safeNumber(optionsData.totalCallVolume);
      const totalPutVolume = safeNumber(optionsData.totalPutVolume);
      const gammaExposure = safeNumber(optionsData.gammaExposure);
      const maxPain = safeNumber(optionsData.maxPain);
      
      analysis += `• Put/Call Ratio: ${putCallRatio.toFixed(2)} (${putCallRatio > 1.2 ? 'BEARISH sentiment' : putCallRatio < 0.8 ? 'BULLISH sentiment' : 'NEUTRAL sentiment'})\n`;
      analysis += `• Call Volume: ${(totalCallVolume / 1000).toFixed(0)}K | Put Volume: ${(totalPutVolume / 1000).toFixed(0)}K\n`;
      if (maxPain > 0) analysis += `• Max Pain Level: $${maxPain.toFixed(2)} (Potential magnet)\n`;
      if (gammaExposure !== 0) {
        analysis += `• Gamma Exposure: ${gammaExposure > 0 ? 'POSITIVE' : 'NEGATIVE'} (${gammaExposure > 0 ? 'Volatility suppression' : 'Volatility amplification'})\n`;
      }
      analysis += `\n`;
    }
    
    // News Sentiment
    if (sentimentData && !sentimentData.error) {
      analysis += `📰 NEWS SENTIMENT:\n`;
      const sentiment = safeString(sentimentData.sentiment);
      analysis += `• Overall Sentiment: ${sentiment.toUpperCase()}\n`;
      if (sentimentData.articles && Array.isArray(sentimentData.articles)) {
        analysis += `• News Volume: ${sentimentData.articles.length} recent articles\n`;
        analysis += `• Market Narrative: ${sentiment === 'positive' ? 'SUPPORTIVE for upward movement' : sentiment === 'negative' ? 'RISK of downward pressure' : 'NEUTRAL - mixed signals'}\n`;
      }
      analysis += `\n`;
    }
    
    // Volume Analysis
    if (volumeData && !volumeData.error) {
      analysis += `📈 VOLUME PROFILE:\n`;
      const currentVolume = safeNumber(volumeData.currentVolume);
      const avgVolume = safeNumber(volumeData.avgVolume);
      const volumeStrength = safeString(volumeData.volumeAnalysis?.strength);
      
      analysis += `• Current Volume: ${(currentVolume / 1000000).toFixed(1)}M\n`;
      analysis += `• vs Average: ${((currentVolume / avgVolume) * 100).toFixed(0)}% of average\n`;
      analysis += `• Volume Strength: ${volumeStrength.toUpperCase()}\n`;
      
      if (volumeData.volumeSpikes && Array.isArray(volumeData.volumeSpikes) && volumeData.volumeSpikes.length > 0) {
        analysis += `• Recent Volume Spikes: ${volumeData.volumeSpikes.length} detected\n`;
      }
      analysis += `\n`;
    }
    
    // AI Trading Recommendation
    analysis += `🎯 AI TRADING RECOMMENDATION:\n`;
    
    const bullishSignals = [];
    const bearishSignals = [];
    const neutralSignals = [];
    
    // Analyze technical signals
    if (technicalData?.indicators) {
      const rsi = safeNumber(technicalData.indicators.rsi);
      const currentPrice = safeNumber(technicalData.indicators.currentPrice || technicalData.currentPrice);
      const sma20 = safeNumber(technicalData.indicators.sma20);
      const sma50 = safeNumber(technicalData.indicators.sma50);
      const macd = safeNumber(technicalData.indicators.macd);
      const volumeRatio = safeNumber(technicalData.indicators.volumeRatio);
      
      if (rsi < 35) bullishSignals.push('Oversold RSI');
      if (rsi > 65) bearishSignals.push('Overbought RSI');
      if (currentPrice > sma20) bullishSignals.push('Above SMA20');
      if (currentPrice < sma20) bearishSignals.push('Below SMA20');
      if (currentPrice > sma50) bullishSignals.push('Above SMA50');
      if (currentPrice < sma50) bearishSignals.push('Below SMA50');
      if (macd > 0) bullishSignals.push('Positive MACD');
      if (macd < 0) bearishSignals.push('Negative MACD');
      if (volumeRatio > 1.3) bullishSignals.push('High volume');
    }
    
    // Analyze options signals
    if (optionsData) {
      const putCallRatio = safeNumber(optionsData.putCallRatio);
      const gammaExposure = safeNumber(optionsData.gammaExposure);
      
      if (putCallRatio < 0.8) bullishSignals.push('Bullish options flow');
      if (putCallRatio > 1.2) bearishSignals.push('Bearish options flow');
      if (gammaExposure > 0) neutralSignals.push('Positive gamma (low volatility expected)');
      if (gammaExposure < 0) neutralSignals.push('Negative gamma (high volatility expected)');
    }
    
    // Analyze sentiment
    const sentiment = safeString(sentimentData?.sentiment);
    if (sentiment === 'positive') bullishSignals.push('Positive news sentiment');
    if (sentiment === 'negative') bearishSignals.push('Negative news sentiment');
    
    // Generate recommendation
    const bullishScore = bullishSignals.length;
    const bearishScore = bearishSignals.length;
    
    if (bullishScore > bearishScore + 1) {
      analysis += `🟢 BULLISH BIAS (Score: ${bullishScore} vs ${bearishScore})\n`;
      analysis += `📍 Key Bullish Factors: ${bullishSignals.slice(0, 3).join(', ')}\n`;
      
      // Generate entry and exit levels
      const currentPrice = safeNumber(technicalData?.indicators?.currentPrice || technicalData?.currentPrice || 100);
      const entryPrice = currentPrice * 0.98; // 2% below current
      const stopLoss = currentPrice * 0.94; // 6% stop loss
      const target1 = currentPrice * 1.05; // 5% target
      const target2 = currentPrice * 1.10; // 10% target
      
      analysis += `💡 TRADING STRATEGY:\n`;
      analysis += `  → Entry Zone: $${entryPrice.toFixed(2)} - $${currentPrice.toFixed(2)}\n`;
      analysis += `  → Stop Loss: $${stopLoss.toFixed(2)} (6% risk)\n`;
      analysis += `  → Target 1: $${target1.toFixed(2)} (5% gain)\n`;
      analysis += `  → Target 2: $${target2.toFixed(2)} (10% gain)\n`;
      
    } else if (bearishScore > bullishScore + 1) {
      analysis += `🔴 BEARISH BIAS (Score: ${bearishScore} vs ${bullishScore})\n`;
      analysis += `📍 Key Bearish Factors: ${bearishSignals.slice(0, 3).join(', ')}\n`;
      
      const currentPrice = safeNumber(technicalData?.indicators?.currentPrice || technicalData?.currentPrice || 100);
      analysis += `💡 TRADING STRATEGY:\n`;
      analysis += `  → Consider protective puts or exit long positions\n`;
      analysis += `  → Short entry (if applicable): $${(currentPrice * 1.02).toFixed(2)}\n`;
      analysis += `  → Downside targets: $${(currentPrice * 0.95).toFixed(2)} - $${(currentPrice * 0.90).toFixed(2)}\n`;
      
    } else {
      analysis += `🟡 NEUTRAL/MIXED SIGNALS (Score: ${bullishScore} vs ${bearishScore})\n`;
      analysis += `📍 Conflicting Signals: Wait for clearer direction\n`;
      analysis += `💡 STRATEGY: Range trading or wait for breakout confirmation\n`;
    }
    
    // Add key dates to watch
    analysis += `\n📅 KEY DATES TO MONITOR:\n`;
    const today = new Date();
    const nextFriday = new Date(today);
    nextFriday.setDate(today.getDate() + (5 - today.getDay() + 7) % 7);
    
    analysis += `• Next OPEX: ${nextFriday.toLocaleDateString()} (Weekly options expiration)\n`;
    analysis += `• Earnings Season: Monitor for upcoming earnings announcements\n`;
    analysis += `• FOMC Meetings: Watch for market-moving policy decisions\n`;
    
    // Risk management
    analysis += `\n⚠️ RISK MANAGEMENT:\n`;
    analysis += `• Position Size: Limit to 2-3% of portfolio per trade\n`;
    analysis += `• Stop Loss: Always use stops to limit downside\n`;
    analysis += `• Time Horizon: Review analysis daily for changing conditions\n`;
    
    return analysis;
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Brain className="h-5 w-5 text-purple-400" />
          <span>AI Comprehensive Trading Analysis</span>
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
          <div className="bg-slate-700/30 rounded-lg p-6">
            <pre className="text-sm text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
              {generateComprehensiveAIAnalysis()}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Index;
