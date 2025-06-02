
import React, { useEffect, useRef } from 'react';

interface TradingViewAdvancedChartProps {
  symbol: string;
  width?: string | number;
  height?: string | number;
  theme?: 'light' | 'dark';
  interval?: string;
  exchange?: 'NASDAQ' | 'NYSE' | 'OTC';
}

export const TradingViewAdvancedChart: React.FC<TradingViewAdvancedChartProps> = ({
  symbol,
  width = "100%",
  height = 500,
  theme = "dark",
  interval = "D",
  exchange = "NASDAQ"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || !symbol) return;

    // Clear existing widget
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Remove old script if exists
    if (scriptRef.current) {
      scriptRef.current.remove();
      scriptRef.current = null;
    }

    // Create widget container
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = typeof height === 'number' ? `${height}px` : String(height);
    widgetContainer.style.width = typeof width === 'number' ? `${width}px` : String(width);
    
    containerRef.current.appendChild(widgetContainer);

    // Create copyright div
    const copyrightDiv = document.createElement('div');
    copyrightDiv.className = 'tradingview-widget-copyright';
    copyrightDiv.innerHTML = '<a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Track all markets on TradingView</span></a>';
    containerRef.current.appendChild(copyrightDiv);

    // Create and configure script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    scriptRef.current = script;
    
    // Ensure symbol is a string and format properly
    let tvSymbol = String(symbol).toUpperCase();
    if (!tvSymbol.includes(':')) {
      tvSymbol = `${exchange}:${tvSymbol}`;
    }
    
    const config = {
      autosize: false,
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
      calendar: false,
      support_host: "https://www.tradingview.com",
      width: typeof width === 'number' ? width : 800,
      height: typeof height === 'number' ? height : 500,
      studies: [
        "STD;Volume",
        "STD;MACD",
        "STD;RSI"
      ],
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      backgroundColor: theme === 'dark' ? "rgba(30, 41, 59, 1)" : "rgba(255, 255, 255, 1)",
      gridColor: theme === 'dark' ? "rgba(51, 65, 85, 1)" : "rgba(226, 232, 240, 1)",
      toolbar_bg: theme === 'dark' ? "#1e293b" : "#ffffff"
    };

    script.innerHTML = JSON.stringify(config);
    containerRef.current.appendChild(script);

    // Cleanup function
    return () => {
      if (scriptRef.current) {
        scriptRef.current.remove();
        scriptRef.current = null;
      }
    };
  }, [symbol, width, height, theme, interval, exchange]);

  if (!symbol) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center" style={{ height: typeof height === 'number' ? `${height}px` : String(height) }}>
        <p className="text-slate-400">No symbol selected</p>
      </div>
    );
  }

  return (
    <div className="tradingview-widget-container bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
      <div 
        ref={containerRef}
        style={{ 
          height: typeof height === 'number' ? `${height}px` : String(height),
          width: typeof width === 'number' ? `${width}px` : String(width),
          minHeight: '400px',
          position: 'relative'
        }}
      />
    </div>
  );
};
