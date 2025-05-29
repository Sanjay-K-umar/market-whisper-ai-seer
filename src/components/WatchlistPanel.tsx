
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Eye, X, Plus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WatchlistPanelProps {
  watchlist: string[];
  onStockSelect: (symbol: string) => void;
  onUpdateWatchlist: (watchlist: string[]) => void;
}

export const WatchlistPanel: React.FC<WatchlistPanelProps> = ({
  watchlist,
  onStockSelect,
  onUpdateWatchlist
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const removeFromWatchlist = (symbol: string) => {
    onUpdateWatchlist(watchlist.filter(s => s !== symbol));
    toast({
      title: "Stock Removed",
      description: `${symbol} removed from watchlist`,
    });
  };

  const addToWatchlist = async () => {
    if (!newSymbol.trim()) return;
    
    const symbol = newSymbol.toUpperCase().trim();
    
    if (watchlist.includes(symbol)) {
      toast({
        title: "Already in Watchlist",
        description: `${symbol} is already in your watchlist`,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Add symbol to watchlist immediately for better UX
      onUpdateWatchlist([...watchlist, symbol]);
      setNewSymbol('');
      setIsAdding(false);
      
      toast({
        title: "Stock Added",
        description: `${symbol} added to watchlist`,
      });
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      toast({
        title: "Error",
        description: "Failed to add stock to watchlist",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addToWatchlist();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewSymbol('');
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Eye className="h-5 w-5" />
          <span>Watchlist</span>
          <Badge variant="secondary" className="ml-auto">
            {watchlist.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {watchlist.map((symbol) => (
          <div
            key={symbol}
            className="flex items-center justify-between p-2 rounded-md bg-slate-700/50 hover:bg-slate-700 transition-colors"
          >
            <button
              onClick={() => onStockSelect(symbol)}
              className="text-white font-medium hover:text-purple-400 transition-colors"
            >
              {symbol}
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeFromWatchlist(symbol)}
              className="h-6 w-6 p-0 text-slate-400 hover:text-red-400"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
        
        {isAdding ? (
          <div className="flex space-x-2">
            <Input
              value={newSymbol}
              onChange={(e) => setNewSymbol(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Enter symbol (e.g., AAPL)"
              className="bg-slate-700 border-slate-600 text-white"
              autoFocus
            />
            <Button
              onClick={addToWatchlist}
              disabled={loading || !newSymbol.trim()}
              size="sm"
              className="bg-purple-600 hover:bg-purple-700"
            >
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full border-dashed border-slate-600 text-slate-400 hover:text-white hover:border-purple-400"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Stock
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
