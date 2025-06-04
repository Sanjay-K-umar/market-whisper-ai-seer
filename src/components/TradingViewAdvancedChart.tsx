
import React, { useEffect, useRef, memo, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Maximize2, Minimize2 } from 'lucide-react';

interface TradingViewAdvancedChartProps {
  symbol: string;
  width?: string | number;
  height?: string | number;
  theme?: 'light' | 'dark';
  interval?: string;
  exchange?: 'NASDAQ' | 'NYSE' | 'OTC';
  adjustableHeight?: boolean;
}

export const TradingViewAdvancedChart: React.FC<TradingViewAdvancedChartProps> = memo(({
  symbol,
  width = "100%",
  height = 1200,
  theme = "dark",
  interval = "D",
  exchange = "NASDAQ",
  adjustableHeight = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentHeight, setCurrentHeight] = useState(typeof height === 'number' ? height : 1200);
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleHeight = () => {
    if (isExpanded) {
      setCurrentHeight(typeof height === 'number' ? height : 1200);
      setIsExpanded(false);
    } else {
      setCurrentHeight(1600);
      setIsExpanded(true);
    }
  };

  useEffect(() => {
    if (!containerRef.current || !symbol) return;

    // Clear existing widget
    containerRef.current.innerHTML = "";

    // Create widget container
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    
    // Create copyright div
    const copyrightDiv = document.createElement('div');
    copyrightDiv.className = 'tradingview-widget-copyright';
    copyrightDiv.innerHTML = '<a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Track all markets on TradingView</span></a>';

    // Create and configure script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    
    // Format symbol properly
    let tvSymbol = String(symbol).toUpperCase();
    if (!tvSymbol.includes(':')) {
      tvSymbol = `${exchange}:${tvSymbol}`;
    }
    
    const config = {
      autosize: true,
      symbol: tvSymbol,
      interval: interval,
      timezone: "Etc/UTC",
      theme: theme,
      style: "1",
      locale: "en",
      withdateranges: true,
      hide_side_toolbar: false,
      allow_symbol_change: true,
      details: true,
      hotlist: true,
      studies: [
        "STD;Volume",
        "STD;MACD",
        "STD;RSI",
        "STD;Bollinger_Bands",
        "STD;Stochastic",
        "STD;Moving_Average_Exponential",
        "STD;Moving_Average_Simple",
        "STD;Williams_Percent_Range",
        "STD;ADX",
        "STD;ATR",
        "STD;VWAP",
        "STD;Awesome_Oscillator",
        "STD;CCI"
      ],
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      support_host: "https://www.tradingview.com"
    };

    script.innerHTML = JSON.stringify(config);
    
    containerRef.current.appendChild(widgetContainer);
    containerRef.current.appendChild(copyrightDiv);
    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, theme, interval, exchange, currentHeight]);

  if (!symbol) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400" style={{ height: `${currentHeight}px` }}>
        <p>No symbol selected</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 relative">
      {adjustableHeight && (
        <div className="absolute top-2 right-2 z-10 flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentHeight(Math.max(800, currentHeight - 200))}
            className="bg-slate-700/80 hover:bg-slate-600/80 text-white"
          >
            -
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentHeight(currentHeight + 200)}
            className="bg-slate-700/80 hover:bg-slate-600/80 text-white"
          >
            +
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleHeight}
            className="bg-slate-700/80 hover:bg-slate-600/80 text-white"
          >
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      )}
      <div 
        ref={containerRef}
        className="tradingview-widget-container"
        style={{ 
          height: `${currentHeight}px`,
          width: typeof width === 'number' ? `${width}px` : String(width),
          minHeight: '800px'
        }}
      />
    </div>
  );
});

TradingViewAdvancedChart.displayName = 'TradingViewAdvancedChart';
