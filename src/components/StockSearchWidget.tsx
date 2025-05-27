
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp } from 'lucide-react';

interface StockSearchWidgetProps {
  selectedStock: string;
  onStockSelect: (symbol: string) => void;
}

export const StockSearchWidget: React.FC<StockSearchWidgetProps> = ({
  selectedStock,
  onStockSelect
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const popularStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corp.' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  ];

  const handleSearch = () => {
    if (searchTerm.trim()) {
      onStockSelect(searchTerm.toUpperCase());
      setSearchTerm('');
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Search className="h-5 w-5" />
          <span>Stock Search</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Input
            placeholder="Enter stock symbol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="bg-slate-900/50 border-slate-600 text-white"
          />
          <Button onClick={handleSearch} className="bg-purple-600 hover:bg-purple-700">
            <Search className="h-4 w-4" />
          </Button>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center">
            <TrendingUp className="h-4 w-4 mr-1" />
            Popular Stocks
          </h4>
          <div className="space-y-1">
            {popularStocks.map((stock) => (
              <button
                key={stock.symbol}
                onClick={() => onStockSelect(stock.symbol)}
                className={`w-full text-left p-2 rounded-md text-sm transition-colors ${
                  selectedStock === stock.symbol
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="font-medium">{stock.symbol}</div>
                <div className="text-xs text-slate-400">{stock.name}</div>
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
