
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
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useStockAnalysis } from "@/hooks/useStockAnalysis";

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
              <h1 className="text-3xl font-bold text-white">Stock Analysis Platform</h1>
              <p className="text-slate-400 mt-1">Advanced AI-powered stock analysis and trading recommendations</p>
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
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column - Search and Watchlist */}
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
          </div>

          {/* Main Content */}
          <div className="col-span-12 lg:col-span-9">
            {selectedStock ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Row 1 */}
                <TechnicalAnalysisPanel symbol={selectedStock} />
                <NewsAnalysisPanel symbol={selectedStock} />
                
                {/* Row 2 */}
                <VolumeAnalysisPanel symbol={selectedStock} />
                <OptionsAnalysisPanel symbol={selectedStock} />
                
                {/* Row 3 */}
                <GammaLevelsPanel symbol={selectedStock} />
                <CatalystPanel symbol={selectedStock} />
                
                {/* Row 4 */}
                <PredictionPanel symbol={selectedStock} />
                <TradingRecommendationPanel symbol={selectedStock} />
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                  <div className="w-24 h-24 mx-auto mb-6 bg-slate-700/50 rounded-full flex items-center justify-center">
                    <RefreshCw className="w-12 h-12 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Select a Stock to Analyze
                  </h3>
                  <p className="text-slate-400">
                    Search for a stock symbol above to start comprehensive analysis including technical indicators, 
                    sentiment analysis, gamma levels, catalyst events, and AI-powered trading recommendations.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
