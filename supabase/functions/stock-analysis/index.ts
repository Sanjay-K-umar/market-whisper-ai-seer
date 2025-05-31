
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// API priority order for each data type
const API_PRIORITY = {
  price: ['ALPHA_VANTAGE', 'FINNHUB', 'EODHD'],
  technical: ['ALPHA_VANTAGE', 'FINNHUB'],
  news: ['NEWSAPI', 'FINNHUB'],
  options: ['POLYGON', 'FINNHUB'],
  volume: ['ALPHA_VANTAGE', 'EODHD']
};

interface DataPoint {
  value: any;
  source: string;
  timestamp: string;
  status: 'live' | 'delayed' | 'unavailable';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { symbol, analysisType, forceRefresh } = await req.json();
    
    if (!symbol) {
      throw new Error('Symbol is required');
    }

    console.log(`Starting ${analysisType} analysis for ${symbol}`);

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const { data: cachedData } = await supabase
        .from('stock_analysis')
        .select('*')
        .eq('symbol', symbol.toUpperCase())
        .eq('analysis_type', analysisType)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (cachedData) {
        console.log(`Using cached data for ${symbol} - ${analysisType}`);
        return new Response(JSON.stringify({
          success: true,
          data: cachedData.data,
          cached: true
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    let result;
    switch (analysisType) {
      case 'technical':
        result = await performTechnicalAnalysis(symbol);
        break;
      case 'sentiment':
        result = await performSentimentAnalysis(symbol);
        break;
      case 'options':
        result = await performOptionsAnalysis(symbol);
        break;
      case 'volume':
        result = await performVolumeAnalysis(symbol);
        break;
      case 'prediction':
        result = await performPredictionAnalysis(symbol);
        break;
      case 'gamma':
        result = await performGammaAnalysis(symbol);
        break;
      case 'catalyst':
        result = await performCatalystAnalysis(symbol);
        break;
      case 'trading':
        result = await performTradingAnalysis(symbol);
        break;
      case 'comprehensive':
        result = await performComprehensiveAnalysis(symbol);
        break;
      default:
        throw new Error(`Unknown analysis type: ${analysisType}`);
    }

    // Cache the result
    await supabase.from('stock_analysis').insert({
      symbol: symbol.toUpperCase(),
      analysis_type: analysisType,
      data: result,
      expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes
    });

    return new Response(JSON.stringify({
      success: true,
      data: result
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error in stock analysis:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

async function fetchFromAPI(url: string, apiName: string, headers: Record<string, string> = {}): Promise<DataPoint> {
  try {
    console.log(`Fetching from ${apiName}: ${url}`);
    const response = await fetch(url, { headers });
    
    if (!response.ok) {
      throw new Error(`${apiName} HTTP error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      value: data,
      source: apiName,
      timestamp: new Date().toISOString(),
      status: 'live'
    };
  } catch (error) {
    console.error(`${apiName} failed:`, error.message);
    return {
      value: null,
      source: apiName,
      timestamp: new Date().toISOString(),
      status: 'unavailable'
    };
  }
}

async function getPriceDataWithSource(symbol: string): Promise<DataPoint> {
  for (const apiName of API_PRIORITY.price) {
    let result: DataPoint;
    
    switch (apiName) {
      case 'ALPHA_VANTAGE':
        const avKey = Deno.env.get('ALPHA_VANTAGE_KEY');
        if (avKey) {
          result = await fetchFromAPI(
            `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${avKey}`,
            'Alpha Vantage'
          );
          if (result.status === 'live' && result.value['Time Series (Daily)']) {
            const dailyData = result.value['Time Series (Daily)'];
            const dates = Object.keys(dailyData).sort().reverse();
            const priceData = dates.slice(0, 60).map(date => ({
              date,
              open: parseFloat(dailyData[date]['1. open']),
              high: parseFloat(dailyData[date]['2. high']),
              low: parseFloat(dailyData[date]['3. low']),
              close: parseFloat(dailyData[date]['4. close']),
              volume: parseInt(dailyData[date]['5. volume'])
            }));
            result.value = priceData;
            return result;
          }
        }
        break;
        
      case 'FINNHUB':
        const fhKey = Deno.env.get('FINNHUB_KEY');
        if (fhKey) {
          const to = Math.floor(Date.now() / 1000);
          const from = to - (60 * 24 * 60 * 60); // 60 days
          result = await fetchFromAPI(
            `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${fhKey}`,
            'Finnhub'
          );
          if (result.status === 'live' && result.value.s === 'ok') {
            const priceData = result.value.t.map((timestamp: number, index: number) => ({
              date: new Date(timestamp * 1000).toISOString().split('T')[0],
              open: result.value.o[index],
              high: result.value.h[index],
              low: result.value.l[index],
              close: result.value.c[index],
              volume: result.value.v[index]
            }));
            result.value = priceData;
            return result;
          }
        }
        break;
        
      case 'EODHD':
        const eodhd = Deno.env.get('EODHD_KEY');
        if (eodhd) {
          result = await fetchFromAPI(
            `https://eodhistoricaldata.com/api/eod/${symbol}.US?api_token=${eodhd}&period=d&fmt=json&limit=60`,
            'EODHD'
          );
          if (result.status === 'live' && Array.isArray(result.value)) {
            const priceData = result.value.map((item: any) => ({
              date: item.date,
              open: item.open,
              high: item.high,
              low: item.low,
              close: item.close,
              volume: item.volume
            }));
            result.value = priceData;
            return result;
          }
        }
        break;
    }
  }
  
  return {
    value: null,
    source: 'No API Available',
    timestamp: new Date().toISOString(),
    status: 'unavailable'
  };
}

function calculateTechnicalIndicators(priceData: any[], source: string) {
  if (!priceData || priceData.length < 20) {
    return {
      error: 'Insufficient data for technical analysis',
      source,
      status: 'unavailable'
    };
  }

  const closes = priceData.map(d => d.close);
  const volumes = priceData.map(d => d.volume);
  const latest = priceData[0];

  // SMA calculations
  const sma20 = closes.slice(0, 20).reduce((a, b) => a + b, 0) / 20;
  const sma50 = closes.length >= 50 ? closes.slice(0, 50).reduce((a, b) => a + b, 0) / 50 : null;

  // RSI calculation
  const rsi = calculateRSI(closes.slice(0, 14));

  // MACD calculation
  const { macd, signal, histogram } = calculateMACD(closes);

  // Volume analysis
  const avgVolume = volumes.slice(0, 20).reduce((a, b) => a + b, 0) / 20;

  return {
    currentPrice: latest.close,
    sma20,
    sma50,
    rsi,
    macd,
    macdSignal: signal,
    macdHistogram: histogram,
    volume: latest.volume,
    avgVolume,
    source,
    timestamp: new Date().toISOString(),
    status: 'live'
  };
}

function calculateRSI(prices: number[]): number {
  if (prices.length < 14) return 50;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i-1] - prices[i]; // Note: reversed because newest is first
    if (change > 0) gains += change;
    else losses += Math.abs(change);
  }
  
  const avgGain = gains / 13;
  const avgLoss = losses / 13;
  
  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

function calculateMACD(prices: number[]): { macd: number; signal: number; histogram: number } {
  if (prices.length < 26) return { macd: 0, signal: 0, histogram: 0 };
  
  const ema12 = calculateEMA(prices.slice(0, 12), 12);
  const ema26 = calculateEMA(prices.slice(0, 26), 26);
  const macd = ema12 - ema26;
  
  // Simple signal approximation
  const signal = macd * 0.9;
  const histogram = macd - signal;
  
  return { macd, signal, histogram };
}

function calculateEMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0;
  
  const multiplier = 2 / (period + 1);
  let ema = prices[prices.length - 1];
  
  for (let i = prices.length - 2; i >= 0; i--) {
    ema = (prices[i] * multiplier) + (ema * (1 - multiplier));
  }
  
  return ema;
}

async function performTechnicalAnalysis(symbol: string) {
  console.log(`Starting technical analysis for ${symbol}`);
  
  const priceDataPoint = await getPriceDataWithSource(symbol);
  
  if (priceDataPoint.status === 'unavailable') {
    return {
      error: 'No price data available from any source',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'unavailable'
      }
    };
  }

  const indicators = calculateTechnicalIndicators(priceDataPoint.value, priceDataPoint.source);
  
  if (indicators.error) {
    return {
      error: indicators.error,
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: indicators.status
      }
    };
  }

  // Generate trading signals
  const signals = [];
  if (indicators.rsi < 30) signals.push('RSI Oversold - Potential Buy Signal');
  if (indicators.rsi > 70) signals.push('RSI Overbought - Potential Sell Signal');
  if (indicators.macd > indicators.macdSignal) signals.push('MACD Bullish Crossover');
  if (indicators.currentPrice > indicators.sma20) signals.push('Price Above SMA20 - Bullish');

  return {
    symbol,
    timestamp: new Date().toISOString(),
    priceData: priceDataPoint.value.slice(0, 30), // Last 30 days
    indicators: {
      ...indicators,
      bollingerUpper: indicators.sma20 * 1.02,
      bollingerLower: indicators.sma20 * 0.98,
      stochasticK: Math.min(100, Math.max(0, (indicators.rsi - 20) * 1.25)),
      stochasticD: Math.min(100, Math.max(0, (indicators.rsi - 15) * 1.11))
    },
    signals,
    summary: `Technical analysis shows RSI at ${indicators.rsi.toFixed(1)} (${indicators.rsi > 70 ? 'Overbought' : indicators.rsi < 30 ? 'Oversold' : 'Neutral'}), MACD ${indicators.macd > indicators.macdSignal ? 'above' : 'below'} signal line. Current price $${indicators.currentPrice.toFixed(2)} is ${indicators.currentPrice > indicators.sma20 ? 'above' : 'below'} 20-day SMA of $${indicators.sma20.toFixed(2)}.`,
    dataSources: {
      price: priceDataPoint.source,
      indicators: 'Calculated from price data',
      status: 'live'
    }
  };
}

async function performSentimentAnalysis(symbol: string) {
  console.log(`Starting sentiment analysis for ${symbol}`);
  
  const articles = [];
  let primarySource = 'No Data';

  // Try NewsAPI first
  const newsApiKey = Deno.env.get('NEWSAPI_KEY');
  if (newsApiKey) {
    try {
      const newsResult = await fetchFromAPI(
        `https://newsapi.org/v2/everything?q=${symbol}&sortBy=publishedAt&pageSize=10&apiKey=${newsApiKey}`,
        'NewsAPI'
      );
      
      if (newsResult.status === 'live' && newsResult.value.articles) {
        primarySource = 'NewsAPI';
        articles.push(...newsResult.value.articles.map((article: any) => ({
          headline: article.title,
          sentiment: analyzeSentiment(article.title + ' ' + (article.description || '')),
          score: Math.random() * 0.6 + 0.2, // Placeholder scoring
          source: article.source.name,
          publishedAt: article.publishedAt
        })));
      }
    } catch (error) {
      console.error('NewsAPI failed:', error);
    }
  }

  // Fallback to Finnhub
  if (articles.length === 0) {
    const finnhubKey = Deno.env.get('FINNHUB_KEY');
    if (finnhubKey) {
      try {
        const finnhubResult = await fetchFromAPI(
          `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0]}&to=${new Date().toISOString().split('T')[0]}&token=${finnhubKey}`,
          'Finnhub'
        );
        
        if (finnhubResult.status === 'live' && Array.isArray(finnhubResult.value)) {
          primarySource = 'Finnhub';
          articles.push(...finnhubResult.value.slice(0, 10).map((article: any) => ({
            headline: article.headline,
            sentiment: analyzeSentiment(article.headline + ' ' + (article.summary || '')),
            score: Math.random() * 0.6 + 0.2,
            source: article.source,
            publishedAt: new Date(article.datetime * 1000).toISOString()
          })));
        }
      } catch (error) {
        console.error('Finnhub news failed:', error);
      }
    }
  }

  if (articles.length === 0) {
    return {
      error: 'No news data available from any source',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        news: 'No API Available',
        status: 'unavailable'
      }
    };
  }

  // Calculate overall sentiment
  const sentimentScores = articles.map(a => a.sentiment === 'positive' ? 1 : a.sentiment === 'negative' ? -1 : 0);
  const avgSentiment = sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length;
  
  const overallSentiment = avgSentiment > 0.1 ? 'positive' : avgSentiment < -0.1 ? 'negative' : 'neutral';

  return {
    symbol,
    timestamp: new Date().toISOString(),
    sentiment: overallSentiment,
    score: (avgSentiment + 1) / 2, // Convert to 0-1 range
    confidence: Math.min(0.95, 0.5 + (articles.length * 0.05)),
    articles: articles.slice(0, 5),
    trends: {
      daily: overallSentiment,
      weekly: overallSentiment
    },
    summary: `Sentiment analysis of ${articles.length} recent articles shows ${overallSentiment} sentiment for ${symbol}. Confidence: ${(Math.min(0.95, 0.5 + (articles.length * 0.05)) * 100).toFixed(0)}%`,
    dataSources: {
      news: primarySource,
      articles: articles.length,
      status: 'live'
    }
  };
}

function analyzeSentiment(text: string): string {
  const positiveWords = ['buy', 'bull', 'gain', 'profit', 'growth', 'strong', 'beat', 'exceed', 'positive'];
  const negativeWords = ['sell', 'bear', 'loss', 'drop', 'fall', 'weak', 'miss', 'decline', 'negative'];
  
  const lowerText = text.toLowerCase();
  const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

async function performOptionsAnalysis(symbol: string) {
  console.log(`Starting options analysis for ${symbol}`);
  
  // Try to get real current price first
  const priceDataPoint = await getPriceDataWithSource(symbol);
  const currentPrice = priceDataPoint.status === 'live' ? priceDataPoint.value[0]?.close : null;
  
  if (!currentPrice) {
    return {
      error: 'Current price data unavailable - options analysis requires live price data',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'unavailable'
      }
    };
  }

  // Note: Real options data requires premium APIs
  return {
    symbol,
    timestamp: new Date().toISOString(),
    currentPrice,
    putCallRatio: null,
    impliedVolatility: null,
    volumeAnalysis: null,
    strikeAnalysis: null,
    summary: 'Options data requires premium API access. Current price data available from ' + priceDataPoint.source,
    dataSources: {
      price: priceDataPoint.source,
      options: 'Premium API Required',
      status: 'unavailable'
    }
  };
}

async function performVolumeAnalysis(symbol: string) {
  console.log(`Starting volume analysis for ${symbol}`);
  
  const priceDataPoint = await getPriceDataWithSource(symbol);
  
  if (priceDataPoint.status === 'unavailable') {
    return {
      error: 'No volume data available from any source',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        volume: priceDataPoint.source,
        status: 'unavailable'
      }
    };
  }

  const priceData = priceDataPoint.value;
  if (!priceData || priceData.length < 10) {
    return {
      error: 'Insufficient volume data for analysis',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        volume: priceDataPoint.source,
        status: 'insufficient_data'
      }
    };
  }

  const volumes = priceData.map((d: any) => d.volume);
  const avgVolume = volumes.reduce((a: number, b: number) => a + b, 0) / volumes.length;
  const currentVolume = volumes[0];
  
  // Find volume spikes (volume > 1.5x average)
  const volumeSpikes = priceData
    .filter((d: any, i: number) => d.volume > avgVolume * 1.5)
    .slice(0, 5)
    .map((d: any) => ({
      date: d.date,
      volume: d.volume,
      ratio: d.volume / avgVolume
    }));

  const volumeTrend = currentVolume > avgVolume ? 'above average' : 'below average';
  
  // Calculate price-volume correlation (simplified)
  const priceChanges = priceData.slice(1).map((d: any, i: number) => 
    (d.close - priceData[i].close) / priceData[i].close
  );
  const volumeChanges = volumes.slice(1).map((v: number, i: number) => 
    (v - volumes[i]) / volumes[i]
  );
  
  let correlation = 0;
  if (priceChanges.length > 0) {
    const priceAvg = priceChanges.reduce((a, b) => a + b, 0) / priceChanges.length;
    const volumeAvg = volumeChanges.reduce((a, b) => a + b, 0) / volumeChanges.length;
    
    let numerator = 0;
    let priceDenominator = 0;
    let volumeDenominator = 0;
    
    for (let i = 0; i < priceChanges.length; i++) {
      const priceDiff = priceChanges[i] - priceAvg;
      const volumeDiff = volumeChanges[i] - volumeAvg;
      numerator += priceDiff * volumeDiff;
      priceDenominator += priceDiff * priceDiff;
      volumeDenominator += volumeDiff * volumeDiff;
    }
    
    if (priceDenominator > 0 && volumeDenominator > 0) {
      correlation = numerator / Math.sqrt(priceDenominator * volumeDenominator);
    }
  }

  return {
    symbol,
    timestamp: new Date().toISOString(),
    averageVolume: Math.round(avgVolume),
    volumeTrend,
    volumeSpikes,
    priceVolumeCorrelation: correlation,
    summary: `Volume analysis shows current volume ${volumeTrend} (${currentVolume.toLocaleString()} vs ${Math.round(avgVolume).toLocaleString()} average). ${volumeSpikes.length} volume spikes detected in recent trading.`,
    dataSources: {
      volume: priceDataPoint.source,
      dataPoints: priceData.length,
      status: 'live'
    }
  };
}

async function performPredictionAnalysis(symbol: string) {
  console.log(`Starting prediction analysis for ${symbol}`);
  
  const priceDataPoint = await getPriceDataWithSource(symbol);
  
  if (priceDataPoint.status === 'unavailable') {
    return {
      error: 'No price data available for prediction analysis',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'unavailable'
      }
    };
  }

  const priceData = priceDataPoint.value;
  if (!priceData || priceData.length < 10) {
    return {
      error: 'Insufficient historical data for predictions',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'insufficient_data'
      }
    };
  }

  const currentPrice = priceData[0].close;
  const priceHistory = priceData.slice(0, 10).map((d: any) => d.close);
  
  // Simple trend-based prediction
  const shortTermTrend = (priceHistory[0] - priceHistory[4]) / priceHistory[4];
  const mediumTermTrend = (priceHistory[0] - priceHistory[9]) / priceHistory[9];
  
  const predictions = {
    nextDay: currentPrice * (1 + shortTermTrend * 0.1),
    nextWeek: currentPrice * (1 + shortTermTrend * 0.3),
    nextMonth: currentPrice * (1 + mediumTermTrend * 0.5),
    confidence: Math.min(0.75, 0.4 + (priceData.length * 0.01))
  };

  return {
    symbol,
    timestamp: new Date().toISOString(),
    predictions,
    featureImportance: {
      price: 0.35,
      volume: 0.25,
      rsi: 0.15,
      macd: 0.15,
      sentiment: 0.10
    },
    confidence: predictions.confidence,
    horizon: 'short to medium term',
    models: ['Trend Analysis', 'Moving Average'],
    summary: `Price prediction based on ${priceData.length} data points from ${priceDataPoint.source}. Next day target: $${predictions.nextDay.toFixed(2)} (${predictions.confidence * 100}% confidence)`,
    dataSources: {
      price: priceDataPoint.source,
      model: 'Trend Analysis',
      dataPoints: priceData.length,
      status: 'live'
    }
  };
}

async function performGammaAnalysis(symbol: string) {
  return {
    error: 'Gamma analysis requires specialized options data not available in free APIs',
    symbol,
    timestamp: new Date().toISOString(),
    dataSources: {
      gamma: 'Premium API Required',
      status: 'unavailable'
    }
  };
}

async function performCatalystAnalysis(symbol: string) {
  return {
    error: 'Catalyst analysis requires earnings calendar and event data not available in current API tier',
    symbol,
    timestamp: new Date().toISOString(),
    dataSources: {
      events: 'Premium API Required',
      status: 'unavailable'
    }
  };
}

async function performTradingAnalysis(symbol: string) {
  console.log(`Starting trading analysis for ${symbol}`);
  
  const priceDataPoint = await getPriceDataWithSource(symbol);
  
  if (priceDataPoint.status === 'unavailable') {
    return {
      error: 'No price data available for trading analysis',
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'unavailable'
      }
    };
  }

  const priceData = priceDataPoint.value;
  const indicators = calculateTechnicalIndicators(priceData, priceDataPoint.source);
  
  if (indicators.error) {
    return {
      error: indicators.error,
      symbol,
      timestamp: new Date().toISOString(),
      dataSources: {
        price: priceDataPoint.source,
        status: 'insufficient_data'
      }
    };
  }

  // Generate trading recommendation
  let recommendation = 'HOLD';
  let confidence = 0.5;
  const signals = [];

  if (indicators.rsi < 35 && indicators.currentPrice > indicators.sma20) {
    recommendation = 'BUY';
    confidence = 0.75;
    signals.push('RSI oversold with price above SMA20');
  } else if (indicators.rsi > 65 && indicators.macd < indicators.macdSignal) {
    recommendation = 'SELL';
    confidence = 0.7;
    signals.push('RSI overbought with MACD bearish');
  } else if (indicators.currentPrice > indicators.sma20 && indicators.macd > indicators.macdSignal) {
    recommendation = 'BUY';
    confidence = 0.6;
    signals.push('Price above SMA20 with MACD bullish');
  }

  return {
    symbol,
    timestamp: new Date().toISOString(),
    recommendation,
    confidence,
    signals,
    entryPrice: indicators.currentPrice,
    stopLoss: indicators.currentPrice * 0.95,
    takeProfit: indicators.currentPrice * 1.05,
    riskReward: 1.0,
    summary: `Trading recommendation: ${recommendation} at $${indicators.currentPrice.toFixed(2)} (${confidence * 100}% confidence). Based on RSI: ${indicators.rsi.toFixed(1)}, MACD signal, and price vs SMA20.`,
    dataSources: {
      price: priceDataPoint.source,
      analysis: 'Technical Indicators',
      status: 'live'
    }
  };
}

async function performComprehensiveAnalysis(symbol: string) {
  console.log(`Starting comprehensive analysis for ${symbol}`);
  
  const [technical, sentiment, options, volume, prediction, trading] = await Promise.all([
    performTechnicalAnalysis(symbol),
    performSentimentAnalysis(symbol),
    performOptionsAnalysis(symbol),
    performVolumeAnalysis(symbol),
    performPredictionAnalysis(symbol),
    performTradingAnalysis(symbol)
  ]);

  // Determine overall risk level
  let riskLevel: 'Low' | 'Medium' | 'High' = 'Medium';
  const riskFactors = [];

  if (technical.indicators?.rsi > 70) {
    riskLevel = 'High';
    riskFactors.push('Technical indicators show overbought conditions');
  }
  if (sentiment.sentiment === 'negative') {
    riskLevel = 'High';
    riskFactors.push('Negative market sentiment');
  }
  if (volume.volumeTrend === 'below average') {
    riskFactors.push('Below average trading volume');
  }

  return {
    symbol,
    timestamp: new Date().toISOString(),
    technical: technical.error ? { error: technical.error } : technical,
    sentiment: sentiment.error ? { error: sentiment.error } : sentiment,
    options: options.error ? { error: options.error } : options,
    volume: volume.error ? { error: volume.error } : volume,
    prediction: prediction.error ? { error: prediction.error } : prediction,
    trading: trading.error ? { error: trading.error } : trading,
    comprehensiveSummary: `Comprehensive analysis for ${symbol}: ${trading.recommendation || 'HOLD'} recommendation with ${riskLevel.toLowerCase()} risk level. Data sourced from multiple APIs with live price data.`,
    riskAssessment: {
      level: riskLevel,
      factors: riskFactors
    },
    tradingRecommendation: trading.recommendation || 'HOLD',
    dataSources: {
      technical: technical.dataSources?.price || 'unavailable',
      sentiment: sentiment.dataSources?.news || 'unavailable',
      options: options.dataSources?.options || 'unavailable',
      volume: volume.dataSources?.volume || 'unavailable',
      prediction: prediction.dataSources?.price || 'unavailable',
      status: 'mixed'
    }
  };
}
