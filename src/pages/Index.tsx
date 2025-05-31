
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
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, TrendingUp, Calendar, Building2, BarChart3, Search } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Professional Trading Platform</h1>
              <p className="text-slate-400 mt-1">Advanced AI-powered analysis with comprehensive TradingView integration</p>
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
                {/* Charts Row */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2">
                    <TradingViewAdvancedChart 
                      symbol={selectedStock} 
                      height={500}
                      theme="dark"
                    />
                  </div>
                  <div className="space-y-4">
                    <TradingViewTechnicalAnalysis 
                      symbol={selectedStock}
                      width={400}
                      height={240}
                      theme="dark"
                    />
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-white text-sm">Fundamentals</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <TradingViewFundamentals 
                          symbol={selectedStock}
                          width={400}
                          height={240}
                          theme="dark"
                        />
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Analysis Panels */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <TechnicalAnalysisPanel symbol={selectedStock} />
                  <NewsAnalysisPanel symbol={selectedStock} />
                  <VolumeAnalysisPanel symbol={selectedStock} />
                  <OptionsAnalysisPanel symbol={selectedStock} />
                  <GammaLevelsPanel symbol={selectedStock} />
                  <CatalystPanel symbol={selectedStock} />
                  <PredictionPanel symbol={selectedStock} />
                  <TradingRecommendationPanel symbol={selectedStock} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
