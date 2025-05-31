
import React, { useEffect, useRef } from 'react';

interface TradingViewCompanyProfileProps {
  symbol: string;
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

export const TradingViewCompanyProfile: React.FC<TradingViewCompanyProfileProps> = ({
  symbol,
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
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-profile.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        width: width,
        height: height,
        isTransparent: false,
        colorTheme: theme,
        symbol: `NASDAQ:${symbol}`,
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
  }, [symbol, width, height, theme]);

  return (
    <div className="tradingview-widget-container bg-slate-800 rounded-lg overflow-hidden">
      <div 
        ref={containerRef}
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    </div>
  );
};
