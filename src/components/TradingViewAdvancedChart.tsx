
import React, { useEffect, useRef } from 'react';

interface TradingViewAdvancedChartProps {
  symbol: string;
  width?: string | number;
  height?: string | number;
  theme?: 'light' | 'dark';
  interval?: string;
}

export const TradingViewAdvancedChart: React.FC<TradingViewAdvancedChartProps> = ({
  symbol,
  width = "100%",
  height = 500,
  theme = "dark",
  interval = "D"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    // Clean up previous script
    if (scriptRef.current) {
      scriptRef.current.remove();
    }

    // Clear container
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

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol: `NASDAQ:${symbol}`,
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
      scriptRef.current = script;
    }

    return () => {
      if (scriptRef.current) {
        scriptRef.current.remove();
      }
    };
  }, [symbol, width, height, theme, interval]);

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
