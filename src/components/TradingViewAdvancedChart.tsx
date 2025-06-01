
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
      
      // Build dynamic symbol with exchange prefix
      const tvSymbol = `${exchange}:${symbol}`;
      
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
        studies: [
          "STD;24h%Volume",
          "STD;Awesome_Oscillator", 
          "STD;Bollinger_Bands",
          "STD;Bull%Bear%Power",
          "STD;MACD",
          "BookerIntradayPivots@tv-basicstudies",
          "STD;Stochastic",
          "STD;Zig_Zag"
        ],
        support_host: "https://www.tradingview.com",
        backgroundColor: theme === 'dark' ? "#1e293b" : "#ffffff",
        gridColor: theme === 'dark' ? "#334155" : "#e2e8f0"
      });

      containerRef.current.appendChild(script);
    }
  }, [symbol, width, height, theme, interval, exchange]);

  return (
    <div className="tradingview-widget-container bg-slate-800 rounded-lg overflow-hidden">
      <div 
        ref={containerRef}
        style={{ 
          height: typeof height === 'number' ? `${height}px` : height,
          width: typeof width === 'number' ? `${width}px` : width 
        }}
      />
    </div>
  );
};
