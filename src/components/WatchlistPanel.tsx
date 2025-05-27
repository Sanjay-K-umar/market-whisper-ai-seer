
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, X, Plus } from 'lucide-react';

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
  const removeFromWatchlist = (symbol: string) => {
    onUpdateWatchlist(watchlist.filter(s => s !== symbol));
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
              className="text-white font-medium"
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
        <Button
          variant="outline"
          className="w-full border-dashed border-slate-600 text-slate-400 hover:text-white hover:border-purple-400"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Stock
        </Button>
      </CardContent>
    </Card>
  );
};
