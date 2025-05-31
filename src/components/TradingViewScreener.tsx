
import React, { useEffect, useRef } from 'react';

interface TradingViewScreenerProps {
  market?: 'america' | 'forex' | 'crypto';
  width?: string | number;
  height?: number;
  theme?: 'light' | 'dark';
}

export const TradingViewScreener: React.FC<TradingViewScreenerProps> = ({
  market = "america",
  width = "100%",
  height = 550,
  theme = "dark"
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
      
      containerRef.current.appendChild(widgetContainer);

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-screener.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        width: width,
        height: height,
        defaultColumn: "overview",
        defaultScreen: "general",
        market: market,
        showToolbar: true,
        colorTheme: theme,
        locale: "en"
      });

      containerRef.current.appendChild(script);
      scriptRef.current = script;
    }

    return () => {
      if (scriptRef.current) {
        scriptRef.current.remove();
      }
    };
  }, [market, width, height, theme]);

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
