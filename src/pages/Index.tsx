
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StockSearchWidget } from "@/components/StockSearchWidget";
import { NewsAnalysisPanel } from "@/components/NewsAnalysisPanel";
import { TechnicalAnalysisPanel } from "@/components/TechnicalAnalysisPanel";
import { VolumeAnalysisPanel } from "@/components/VolumeAnalysisPanel";
import { OptionsAnalysisPanel } from "@/components/OptionsAnalysisPanel";
import { PredictionPanel } from "@/components/PredictionPanel";
import { WatchlistPanel } from "@/components/WatchlistPanel";
import { TrendingUp, Activity, BarChart3, Target, Eye, Newspaper } from 'lucide-react';

const Index = () => {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [watchlist, setWatchlist] = useState(['AAPL', 'MSFT', 'GOOGL', 'TSLA']);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-8 w-8 text-purple-400" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  AI Stock Predictor
                </h1>
              </div>
              <Badge variant="outline" className="border-purple-400 text-purple-400">
                Multi-Modal Analysis
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-slate-400">
                Market Status: <span className="text-green-400">Open</span>
              </div>
              <div className="text-sm text-slate-400">
                Last Update: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Stock Search & Watchlist */}
          <div className="lg:col-span-1 space-y-6">
            <StockSearchWidget 
              selectedStock={selectedStock}
              onStockSelect={setSelectedStock}
            />
            <WatchlistPanel 
              watchlist={watchlist}
              onStockSelect={setSelectedStock}
              onUpdateWatchlist={setWatchlist}
            />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <h2 className="text-3xl font-bold mb-2">{selectedStock}</h2>
              <div className="flex items-center space-x-4 text-sm text-slate-400">
                <span>Real-time analysis powered by multiple data sources</span>
                <Badge variant="secondary" className="bg-green-900/30 text-green-400 border-green-700">
                  Live Data
                </Badge>
              </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-6 bg-slate-800/50 border border-slate-700">
                <TabsTrigger value="overview" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Overview</span>
                </TabsTrigger>
                <TabsTrigger value="technical" className="flex items-center space-x-2">
                  <Activity className="h-4 w-4" />
                  <span>Technical</span>
                </TabsTrigger>
                <TabsTrigger value="volume" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Volume</span>
                </TabsTrigger>
                <TabsTrigger value="options" className="flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>Options</span>
                </TabsTrigger>
                <TabsTrigger value="news" className="flex items-center space-x-2">
                  <Newspaper className="h-4 w-4" />
                  <span>News</span>
                </TabsTrigger>
                <TabsTrigger value="predictions" className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>AI Predictions</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TechnicalAnalysisPanel symbol={selectedStock} />
                  <NewsAnalysisPanel symbol={selectedStock} />
                </div>
              </TabsContent>

              <TabsContent value="technical" className="mt-6">
                <TechnicalAnalysisPanel symbol={selectedStock} detailed={true} />
              </TabsContent>

              <TabsContent value="volume" className="mt-6">
                <VolumeAnalysisPanel symbol={selectedStock} />
              </TabsContent>

              <TabsContent value="options" className="mt-6">
                <OptionsAnalysisPanel symbol={selectedStock} />
              </TabsContent>

              <TabsContent value="news" className="mt-6">
                <NewsAnalysisPanel symbol={selectedStock} detailed={true} />
              </TabsContent>

              <TabsContent value="predictions" className="mt-6">
                <PredictionPanel symbol={selectedStock} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
