
import React, { useEffect, useRef } from 'react';

interface TradingViewHotlistsProps {
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

export const TradingViewHotlists: React.FC<TradingViewHotlistsProps> = ({
  width = 400,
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
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-hotlists.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        colorTheme: theme,
        dateRange: "12M",
        exchange: "US",
        showChart: true,
        locale: "en",
        width: width,
        height: height
      });

      containerRef.current.appendChild(script);
      scriptRef.current = script;
    }

    return () => {
      if (scriptRef.current) {
        scriptRef.current.remove();
      }
    };
  }, [width, height, theme]);

  return (
    <div className="tradingview-widget-container bg-slate-800 rounded-lg overflow-hidden">
      <div 
        ref={containerRef}
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    </div>
  );
};
