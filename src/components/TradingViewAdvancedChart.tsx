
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

  useEffect(() => {
    // Clear existing widget (if any)
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Create new container and script
    if (containerRef.current) {
      const widgetContainer = document.createElement('div');
      widgetContainer.className = 'tradingview-widget-container__widget';
      widgetContainer.style.height = typeof height === 'number' ? `${height}px` : height;
      widgetContainer.style.width = typeof width === 'number' ? `${width}px` : width;
      
      containerRef.current.appendChild(widgetContainer);

      // Create copyright div
      const copyrightDiv = document.createElement('div');
      copyrightDiv.className = 'tradingview-widget-copyright';
      copyrightDiv.innerHTML = '<a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Track all markets on TradingView</span></a>';
      containerRef.current.appendChild(copyrightDiv);

      // Create script element
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.async = true;
      
      // Try different symbol formats to ensure chart loads
      let tvSymbol = symbol;
      
      // First try with exchange prefix
      if (exchange && !symbol.includes(':')) {
        tvSymbol = `${exchange}:${symbol}`;
      }
      
      script.innerHTML = JSON.stringify({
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
        calendar: false,
        support_host: "https://www.tradingview.com",
        container_id: "tradingview_chart",
        // Enhanced chart settings for better display
        studies: [
          "STD;Volume",
          "STD;MACD",
          "STD;RSI"
        ],
        // Ensure proper sizing
        width: typeof width === 'number' ? width : undefined,
        height: typeof height === 'number' ? height : undefined,
        // Fallback symbol handling
        enable_publishing: false,
        hide_top_toolbar: false,
        hide_legend: false,
        save_image: true,
        backgroundColor: theme === 'dark' ? "#1e293b" : "#ffffff",
        gridColor: theme === 'dark' ? "#334155" : "#e2e8f0"
      });

      containerRef.current.appendChild(script);
      
      // Fallback: if chart doesn't load, try without exchange prefix
      setTimeout(() => {
        if (containerRef.current && containerRef.current.children.length === 2) {
          // Chart might not have loaded, try alternate symbol format
          const fallbackScript = document.createElement('script');
          fallbackScript.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
          fallbackScript.async = true;
          fallbackScript.innerHTML = JSON.stringify({
            autosize: true,
            symbol: symbol, // Try without exchange prefix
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
            support_host: "https://www.tradingview.com",
            backgroundColor: theme === 'dark' ? "#1e293b" : "#ffffff",
            gridColor: theme === 'dark' ? "#334155" : "#e2e8f0"
          });
          
          // Clear and add fallback
          const newContainer = document.createElement('div');
          newContainer.className = 'tradingview-widget-container__widget';
          newContainer.style.height = typeof height === 'number' ? `${height}px` : height;
          newContainer.style.width = typeof width === 'number' ? `${width}px` : width;
          
          if (containerRef.current) {
            containerRef.current.innerHTML = '';
            containerRef.current.appendChild(newContainer);
            containerRef.current.appendChild(copyrightDiv);
            containerRef.current.appendChild(fallbackScript);
          }
        }
      }, 3000);
    }
  }, [symbol, width, height, theme, interval, exchange]);

  return (
    <div className="tradingview-widget-container bg-slate-800 rounded-lg overflow-hidden">
      <div 
        ref={containerRef}
        style={{ 
          height: typeof height === 'number' ? `${height}px` : height,
          width: typeof width === 'number' ? `${width}px` : width,
          minHeight: '400px'
        }}
      />
    </div>
  );
};
