
import React, { useEffect, useRef, memo } from 'react';

interface TradingViewAdvancedChartProps {
  symbol: string;
  width?: string | number;
  height?: string | number;
  theme?: 'light' | 'dark';
  interval?: string;
  exchange?: 'NASDAQ' | 'NYSE' | 'OTC';
}

export const TradingViewAdvancedChart: React.FC<TradingViewAdvancedChartProps> = memo(({
  symbol,
  width = "100%",
  height = 600,
  theme = "dark",
  interval = "D",
  exchange = "NASDAQ"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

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
        "STD;Moving_Average_Exponential"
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
  }, [symbol, theme, interval, exchange]);

  if (!symbol) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400" style={{ height: typeof height === 'number' ? `${height}px` : String(height) }}>
        <p>No symbol selected</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
      <div 
        ref={containerRef}
        className="tradingview-widget-container"
        style={{ 
          height: typeof height === 'number' ? `${height}px` : String(height),
          width: typeof width === 'number' ? `${width}px` : String(width),
          minHeight: '500px'
        }}
      />
    </div>
  );
});

TradingViewAdvancedChart.displayName = 'TradingViewAdvancedChart';
