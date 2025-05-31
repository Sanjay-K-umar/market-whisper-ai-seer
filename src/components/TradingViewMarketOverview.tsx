
import React, { useEffect, useRef } from 'react';

interface TradingViewMarketOverviewProps {
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

export const TradingViewMarketOverview: React.FC<TradingViewMarketOverviewProps> = ({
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
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        colorTheme: theme,
        dateRange: "12M",
        showChart: true,
        locale: "en",
        largeChartUrl: "",
        isTransparent: false,
        showSymbolLogo: true,
        showFloatingTooltip: false,
        width: width,
        height: height,
        tabs: [
          {
            title: "Indices",
            symbols: [
              {"s": "FOREXCOM:SPXUSD","d": "S&P 500"},
              {"s": "FOREXCOM:NSXUSD","d": "US 100 Cash CFD"},
              {"s": "FOREXCOM:DJI","d": "Dow Jones"},
              {"s": "INDEX:NKY","d": "Nikkei 225"},
              {"s": "INDEX:DEU40","d": "DAX 40"},
              {"s": "FOREXCOM:UKXGBP","d": "FTSE 100"}
            ]
          },
          {
            title: "Forex",
            symbols: [
              {"s": "FX:EURUSD","d": "EUR/USD"},
              {"s": "FX:GBPUSD","d": "GBP/USD"},
              {"s": "FX:USDJPY","d": "USD/JPY"},
              {"s": "FX:AUDUSD","d": "AUD/USD"},
              {"s": "FX:USDCAD","d": "USD/CAD"}
            ]
          },
          {
            title: "Futures",
            symbols: [
              {"s": "CME:ES1!","d": "E-mini S&P 500"},
              {"s": "CME:HG1!","d": "Copper"},
              {"s": "CME:CL1!","d": "Crude Oil"},
              {"s": "CME:ZS1!","d": "Soybeans"},
              {"s": "CME:ZC1!","d": "Corn"}
            ]
          },
          {
            title: "Bonds",
            symbols: [
              {"s": "CME:UB1!","d": "Euro Bund"},
              {"s": "CME:ZN1!","d": "10-Yr T-Note"},
              {"s": "CME:ZF1!","d": "5-Yr T-Note"}
            ]
          }
        ]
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
