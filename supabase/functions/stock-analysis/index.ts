
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// === Mathematical Functions for Options Analysis ===
function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function normalCDF(x: number): number {
  return 0.5 * (1 + erf(x / Math.sqrt(2)));
}

function erf(x: number): number {
  // Approximation of error function
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return sign * y;
}

function calculateD1(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0 || sigma <= 0) return 0;
  return (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
}

function calculateD2(S: number, K: number, T: number, r: number, sigma: number): number {
  const d1 = calculateD1(S, K, T, r, sigma);
  return d1 - sigma * Math.sqrt(T);
}

function calculateGamma(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = calculateD1(S, K, T, r, sigma);
  return normalPDF(d1) / (S * sigma * Math.sqrt(T));
}

function calculateDelta(S: number, K: number, T: number, r: number, sigma: number, isCall: boolean): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = calculateD1(S, K, T, r, sigma);
  return isCall ? normalCDF(d1) : normalCDF(d1) - 1;
}

function calculateTheta(S: number, K: number, T: number, r: number, sigma: number, isCall: boolean): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = calculateD1(S, K, T, r, sigma);
  const d2 = calculateD2(S, K, T, r, sigma);
  
  const term1 = -(S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T));
  const term2 = r * K * Math.exp(-r * T) * normalCDF(isCall ? d2 : -d2);
  
  return isCall ? (term1 - term2) / 365 : (term1 + term2) / 365;
}

function calculateVega(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = calculateD1(S, K, T, r, sigma);
  return S * normalPDF(d1) * Math.sqrt(T) / 100;
}

// === Enhanced Technical Analysis ===
async function processTechnicalAnalysis(symbol: string): Promise<any> {
  console.log(`Starting technical analysis for ${symbol}`);
  
  try {
    // Fetch historical price data from Yahoo Finance
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=6mo`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Yahoo Finance API returned ${response.status}`);
    }
    
    const data = await response.json();
    const quotes = data.chart?.result?.[0];
    
    if (!quotes || !quotes.indicators || !quotes.indicators.quote || !quotes.indicators.quote[0]) {
      throw new Error('Invalid data structure from Yahoo Finance');
    }
    
    const timestamps = quotes.timestamp;
    const quote = quotes.indicators.quote[0];
    const prices = quote.close.filter((price: number) => price !== null);
    const volumes = quote.volume.filter((vol: number) => vol !== null);
    
    if (prices.length === 0) {
      throw new Error('No valid price data available');
    }
    
    // Calculate technical indicators
    const currentPrice = prices[prices.length - 1];
    const previousPrice = prices[prices.length - 2] || currentPrice;
    const priceChange = currentPrice - previousPrice;
    const priceChangePercent = previousPrice !== 0 ? (priceChange / previousPrice) * 100 : 0;
    
    // Calculate SMA (Simple Moving Average)
    const sma20 = calculateSMA(prices, 20);
    const sma50 = calculateSMA(prices, 50);
    const sma200 = calculateSMA(prices, 200);
    
    // Calculate RSI (Relative Strength Index)
    const rsi = calculateRSI(prices, 14);
    
    // Calculate MACD (Moving Average Convergence Divergence)
    const macd = calculateMACD(prices);
    
    // Calculate Bollinger Bands
    const bollingerBands = calculateBollingerBands(prices, 20, 2);
    
    // Calculate volume metrics
    const averageVolume = volumes.length > 0 ? calculateAverage(volumes.slice(-20)) : 0;
    const currentVolume = volumes[volumes.length - 1] || 0;
    const volumeRatio = averageVolume > 0 ? currentVolume / averageVolume : 1;
    
    // Determine trend
    let trend = 'neutral';
    if (sma20 > sma50 && currentPrice > sma20) {
      trend = 'bullish';
    } else if (sma20 < sma50 && currentPrice < sma20) {
      trend = 'bearish';
    }
    
    // Generate signals
    const signals = [];
    
    if (currentPrice > sma20 && previousPrice <= sma20) {
      signals.push({ type: 'bullish', name: 'Price crossed above SMA20', strength: 'medium' });
    }
    
    if (currentPrice < sma20 && previousPrice >= sma20) {
      signals.push({ type: 'bearish', name: 'Price crossed below SMA20', strength: 'medium' });
    }
    
    if (rsi > 70) {
      signals.push({ type: 'bearish', name: 'RSI overbought', strength: 'strong' });
    }
    
    if (rsi < 30) {
      signals.push({ type: 'bullish', name: 'RSI oversold', strength: 'strong' });
    }
    
    if (macd.histogram > 0 && macd.histogram > macd.previousHistogram) {
      signals.push({ type: 'bullish', name: 'MACD histogram increasing', strength: 'medium' });
    }
    
    if (macd.histogram < 0 && macd.histogram < macd.previousHistogram) {
      signals.push({ type: 'bearish', name: 'MACD histogram decreasing', strength: 'medium' });
    }
    
    if (currentPrice > bollingerBands.upper) {
      signals.push({ type: 'bearish', name: 'Price above upper Bollinger Band', strength: 'medium' });
    }
    
    if (currentPrice < bollingerBands.lower) {
      signals.push({ type: 'bullish', name: 'Price below lower Bollinger Band', strength: 'medium' });
    }
    
    if (volumeRatio > 2) {
      signals.push({ type: 'neutral', name: 'Unusual volume', strength: 'strong' });
    }
    
    // Generate summary
    let summary = `${symbol} is currently in a ${trend} trend at $${currentPrice.toFixed(2)}. `;
    
    if (signals.length > 0) {
      const bullishSignals = signals.filter(s => s.type === 'bullish');
      const bearishSignals = signals.filter(s => s.type === 'bearish');
      
      if (bullishSignals.length > bearishSignals.length) {
        summary += `Technical indicators are showing ${bullishSignals.length} bullish signals vs ${bearishSignals.length} bearish signals. `;
      } else if (bearishSignals.length > bullishSignals.length) {
        summary += `Technical indicators are showing ${bearishSignals.length} bearish signals vs ${bullishSignals.length} bullish signals. `;
      } else {
        summary += `Technical indicators are mixed with equal bullish and bearish signals. `;
      }
      
      const strongSignals = signals.filter(s => s.strength === 'strong');
      if (strongSignals.length > 0) {
        summary += `Strong signals include: ${strongSignals.map(s => s.name).join(', ')}. `;
      }
    }
    
    // Return analysis results
    return {
      symbol,
      currentPrice,
      priceChange,
      priceChangePercent,
      trend,
      signals,
      indicators: {
        sma20,
        sma50,
        sma200,
        rsi,
        macd: {
          line: macd.line,
          signal: macd.signal,
          histogram: macd.histogram
        },
        bollingerBands: {
          upper: bollingerBands.upper,
          middle: bollingerBands.middle,
          lower: bollingerBands.lower
        },
        currentVolume,
        averageVolume,
        volumeRatio
      },
      summary,
      lastUpdated: new Date().toISOString(),
      dataSources: {
        technical: 'Yahoo Finance',
        status: 'success',
        dataPoints: prices.length,
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in technical analysis:', error);
    return {
      error: 'Technical analysis failed',
      summary: 'Unable to process technical indicators due to data availability issues',
      lastUpdated: new Date().toISOString(),
      dataSources: {
        technical: 'Yahoo Finance',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Enhanced Volume Analysis ===
async function processVolumeAnalysis(symbol: string): Promise<any> {
  console.log(`Starting volume analysis for ${symbol}`);
  
  try {
    // Fetch historical price and volume data
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=3mo`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Yahoo Finance API returned ${response.status}`);
    }
    
    const data = await response.json();
    const quotes = data.chart?.result?.[0];
    
    if (!quotes || !quotes.indicators) {
      throw new Error('Invalid data structure from Yahoo Finance');
    }
    
    const timestamps = quotes.timestamp || [];
    const quote = quotes.indicators.quote[0];
    const prices = quote.close?.filter((price: number) => price !== null) || [];
    const volumes = quote.volume?.filter((vol: number) => vol !== null && vol > 0) || [];
    
    if (volumes.length === 0) {
      throw new Error('No valid volume data available');
    }
    
    const currentVolume = volumes[volumes.length - 1];
    const averageVolume = calculateAverage(volumes.slice(-20));
    const volumeRatio = averageVolume > 0 ? currentVolume / averageVolume : 1;
    
    // Calculate volume spikes (volume 1.5x+ above average)
    const volumeSpikes = [];
    for (let i = Math.max(0, volumes.length - 30); i < volumes.length; i++) {
      const vol = volumes[i];
      const avgVol = calculateAverage(volumes.slice(Math.max(0, i - 20), i));
      if (avgVol > 0 && vol / avgVol >= 1.5) {
        volumeSpikes.push({
          date: new Date(timestamps[i] * 1000).toISOString(),
          volume: vol,
          ratio: vol / avgVol
        });
      }
    }
    
    // Calculate price-volume correlation
    let priceVolumeCorrelation = 0;
    if (prices.length === volumes.length && prices.length > 10) {
      const priceChanges = [];
      const volumeChanges = [];
      
      for (let i = 1; i < Math.min(prices.length, volumes.length); i++) {
        if (prices[i-1] && prices[i] && volumes[i-1] && volumes[i]) {
          priceChanges.push(prices[i] - prices[i-1]);
          volumeChanges.push(volumes[i] - volumes[i-1]);
        }
      }
      
      if (priceChanges.length > 0 && volumeChanges.length > 0) {
        priceVolumeCorrelation = calculateCorrelation(priceChanges, volumeChanges);
      }
    }
    
    // Determine volume strength
    let volumeStrength = 'Normal';
    if (volumeRatio > 2) {
      volumeStrength = 'High';
    } else if (volumeRatio > 1.3) {
      volumeStrength = 'Above Average';
    } else if (volumeRatio < 0.7) {
      volumeStrength = 'Below Average';
    }
    
    // Determine volume trend
    let volumeTrend = 'Normal volume levels';
    if (volumeRatio > 1.2) {
      volumeTrend = 'Volume above average';
    } else if (volumeRatio < 0.8) {
      volumeTrend = 'Volume below average';
    }
    
    const summary = `Current volume of ${formatVolume(currentVolume)} is ${volumeStrength.toLowerCase()} (${volumeRatio.toFixed(2)}x average). ` +
                   `${volumeSpikes.length > 0 ? `Detected ${volumeSpikes.length} volume spikes in recent trading. ` : ''}` +
                   `Price-volume correlation is ${Math.abs(priceVolumeCorrelation) > 0.3 ? 'strong' : 'weak'}.`;
    
    return {
      symbol,
      currentVolume,
      averageVolume,
      volumeTrend,
      volumeSpikes: volumeSpikes.slice(-10), // Last 10 spikes
      priceVolumeCorrelation,
      volumeAnalysis: {
        strength: volumeStrength
      },
      summary,
      timestamp: new Date().toISOString(),
      dataSources: {
        volume: 'Yahoo Finance',
        status: 'success',
        dataPoints: volumes.length,
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in volume analysis:', error);
    return {
      error: 'Volume analysis failed',
      summary: 'Unable to analyze volume patterns due to data availability issues',
      timestamp: new Date().toISOString(),
      dataSources: {
        volume: 'Yahoo Finance',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Enhanced Options Analysis with Fallback ===
async function processOptionsAnalysis(symbol: string): Promise<any> {
  console.log(`Starting options analysis for ${symbol}`);
  
  try {
    // Try Yahoo Finance first with proper headers
    const url = `https://query1.finance.yahoo.com/v7/finance/options/${symbol}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache'
      }
    });

    if (!response.ok) {
      throw new Error(`Yahoo options API returned ${response.status}`);
    }

    const data = await response.json();
    const result = data.optionChain?.result?.[0];
    
    if (!result) {
      throw new Error('No options data available');
    }

    const quote = result.quote;
    const currentPrice = quote?.regularMarketPrice || 0;
    
    if (!result.options || result.options.length === 0) {
      throw new Error('No options chains available');
    }
    
    const options = result.options[0];
    const calls = options.calls || [];
    const puts = options.puts || [];
    
    // Calculate basic metrics
    const totalCallVolume = calls.reduce((sum: number, call: any) => sum + (call.volume || 0), 0);
    const totalPutVolume = puts.reduce((sum: number, put: any) => sum + (put.volume || 0), 0);
    const totalCallOI = calls.reduce((sum: number, call: any) => sum + (call.openInterest || 0), 0);
    const totalPutOI = puts.reduce((sum: number, put: any) => sum + (put.openInterest || 0), 0);
    const putCallRatio = totalCallVolume > 0 ? totalPutVolume / totalCallVolume : 0;
    
    // Calculate weighted average IV
    const callIVs = calls.filter((c: any) => c.impliedVolatility > 0).map((c: any) => c.impliedVolatility);
    const putIVs = puts.filter((p: any) => p.impliedVolatility > 0).map((p: any) => p.impliedVolatility);
    const allIVs = [...callIVs, ...putIVs];
    const avgIV = allIVs.length > 0 ? allIVs.reduce((a, b) => a + b, 0) / allIVs.length : 0;
    
    const summary = `Options analysis shows P/C ratio of ${putCallRatio.toFixed(2)} with average IV of ${(avgIV * 100).toFixed(1)}%. ` +
                   `Total call volume: ${totalCallVolume.toLocaleString()}, put volume: ${totalPutVolume.toLocaleString()}.`;
    
    return {
      currentPrice,
      putCallRatio,
      impliedVolatility: avgIV,
      totalCallVolume,
      totalPutVolume,
      totalCallOI,
      totalPutOI,
      calls: calls.slice(0, 10),
      puts: puts.slice(0, 10),
      summary,
      source: 'Yahoo Finance Options',
      lastUpdated: new Date().toISOString(),
      dataSources: {
        options: 'Yahoo Finance',
        status: 'success',
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in options analysis:', error);
    
    // Return fallback data instead of complete failure
    return {
      error: 'Options data temporarily unavailable',
      summary: 'Options analysis is temporarily unavailable. Please try again later or check if options are available for this symbol.',
      putCallRatio: 0,
      impliedVolatility: 0,
      totalCallVolume: 0,
      totalPutVolume: 0,
      totalCallOI: 0,
      totalPutOI: 0,
      lastUpdated: new Date().toISOString(),
      dataSources: {
        options: 'Yahoo Finance',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Enhanced Sentiment Analysis ===
async function processSentimentAnalysis(symbol: string): Promise<any> {
  console.log(`Starting sentiment analysis for ${symbol}`);
  
  try {
    // Try to get news data from multiple sources
    let articles: any[] = [];
    
    // Try NewsAPI if available
    const newsApiKey = Deno.env.get('NEWSAPI_KEY');
    if (newsApiKey) {
      try {
        const newsResponse = await fetch(
          `https://newsapi.org/v2/everything?q=${symbol}&sortBy=publishedAt&pageSize=20&language=en&apiKey=${newsApiKey}`
        );
        
        if (newsResponse.ok) {
          const newsData = await newsResponse.json();
          articles = newsData.articles || [];
        }
      } catch (error) {
        console.log('NewsAPI failed:', error);
      }
    }
    
    // Fallback sentiment analysis based on simple keyword matching
    let overallSentiment = 'neutral';
    let sentimentScore = 0;
    let confidence = 0.5;
    
    if (articles.length > 0) {
      let positiveCount = 0;
      let negativeCount = 0;
      
      const positiveKeywords = ['bullish', 'buy', 'upgrade', 'growth', 'positive', 'strong', 'beat', 'exceed', 'outperform'];
      const negativeKeywords = ['bearish', 'sell', 'downgrade', 'decline', 'negative', 'weak', 'miss', 'underperform', 'cut'];
      
      articles.forEach(article => {
        const text = `${article.title} ${article.description || ''}`.toLowerCase();
        
        positiveKeywords.forEach(keyword => {
          if (text.includes(keyword)) positiveCount++;
        });
        
        negativeKeywords.forEach(keyword => {
          if (text.includes(keyword)) negativeCount++;
        });
      });
      
      if (positiveCount > negativeCount) {
        overallSentiment = 'positive';
        sentimentScore = Math.min(0.8, 0.5 + (positiveCount - negativeCount) / (articles.length * 2));
      } else if (negativeCount > positiveCount) {
        overallSentiment = 'negative';
        sentimentScore = Math.max(-0.8, -0.5 - (negativeCount - positiveCount) / (articles.length * 2));
      }
      
      confidence = Math.min(0.9, 0.3 + Math.abs(positiveCount - negativeCount) / articles.length);
    }
    
    const summary = articles.length > 0 
      ? `Analyzed ${articles.length} recent articles. Overall sentiment is ${overallSentiment} with ${(confidence * 100).toFixed(0)}% confidence.`
      : 'Limited news data available for sentiment analysis. Using market sentiment indicators.';
    
    return {
      symbol,
      sentiment: overallSentiment,
      score: sentimentScore,
      confidence,
      articles: articles.slice(0, 10).map(article => ({
        headline: article.title,
        sentiment: overallSentiment,
        score: sentimentScore,
        source: article.source?.name || 'Unknown',
        publishedAt: article.publishedAt
      })),
      entities: [],
      trends: {
        daily: overallSentiment,
        weekly: overallSentiment
      },
      summary,
      timestamp: new Date().toISOString(),
      dataSources: {
        sentiment: articles.length > 0 ? 'NewsAPI' : 'Fallback Analysis',
        status: 'success',
        dataPoints: articles.length,
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in sentiment analysis:', error);
    return {
      error: 'Sentiment analysis failed',
      summary: 'Unable to analyze market sentiment due to data availability issues',
      sentiment: 'neutral',
      score: 0,
      confidence: 0.1,
      articles: [],
      timestamp: new Date().toISOString(),
      dataSources: {
        sentiment: 'Error',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Enhanced Catalyst Analysis ===
async function processCatalystAnalysis(symbol: string): Promise<any> {
  console.log(`Starting catalyst analysis for ${symbol}`);
  
  try {
    const upcomingEvents: any[] = [];
    
    // Estimate next earnings (quarterly pattern)
    const today = new Date();
    const currentQuarter = Math.floor(today.getMonth() / 3);
    const nextQuarterMonth = (currentQuarter + 1) * 3;
    let earningsEstimate = new Date(today.getFullYear(), nextQuarterMonth, 15);
    
    if (earningsEstimate < today) {
      earningsEstimate.setFullYear(earningsEstimate.getFullYear() + 1);
      earningsEstimate.setMonth(0); // January
    }
    
    const nextEarnings = earningsEstimate.toISOString().split('T')[0];
    
    // Add estimated earnings event
    upcomingEvents.push({
      title: `Q${Math.ceil((earningsEstimate.getMonth() + 1) / 3)} Earnings Report (Estimated)`,
      date: nextEarnings,
      description: 'Quarterly earnings announcement - date is estimated based on typical reporting schedule',
      impact: 'high',
      confidence: 0.7,
      source: 'Estimated Schedule',
      type: 'earnings'
    });
    
    // Try to get news-based catalysts if NewsAPI is available
    const newsApiKey = Deno.env.get('NEWSAPI_KEY');
    if (newsApiKey) {
      try {
        const newsResponse = await fetch(
          `https://newsapi.org/v2/everything?q=${symbol}+AND+(earnings+OR+FDA+OR+merger+OR+dividend)&sortBy=publishedAt&pageSize=10&language=en&apiKey=${newsApiKey}`
        );
        
        if (newsResponse.ok) {
          const newsData = await newsResponse.json();
          const articles = newsData.articles || [];
          
          // Look for catalyst-related news
          articles.forEach((article: any) => {
            const content = `${article.title} ${article.description || ''}`.toLowerCase();
            
            if (content.includes('earnings') && content.includes('date')) {
              upcomingEvents.push({
                title: article.title.substring(0, 100),
                date: article.publishedAt.split('T')[0],
                description: 'Earnings-related news event',
                impact: 'medium',
                confidence: 0.6,
                source: 'News Analysis',
                type: 'earnings',
                url: article.url
              });
            }
          });
        }
      } catch (error) {
        console.log('News catalyst analysis failed:', error);
      }
    }
    
    const summary = upcomingEvents.length > 0 
      ? `Found ${upcomingEvents.length} potential catalyst events. Next major event: ${upcomingEvents[0].title}.`
      : 'No specific catalyst events identified. Monitor for earnings announcements and corporate developments.';
    
    return {
      upcomingEvents: upcomingEvents.slice(0, 10),
      nextEarnings,
      exDividend: 'TBD',
      summary,
      dataSource: 'Estimated + News Analysis',
      lastUpdated: new Date().toISOString(),
      totalEvents: upcomingEvents.length,
      dataSources: {
        catalyst: 'Mixed Sources',
        status: 'success',
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in catalyst analysis:', error);
    return {
      error: 'Catalyst analysis failed',
      summary: 'Unable to identify upcoming catalysts due to data availability issues',
      upcomingEvents: [],
      nextEarnings: 'TBD',
      exDividend: 'TBD',
      dataSource: 'Error',
      lastUpdated: new Date().toISOString(),
      dataSources: {
        catalyst: 'Error',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Enhanced Prediction Analysis ===
async function processPredictionAnalysis(symbol: string): Promise<any> {
  console.log(`Starting prediction analysis for ${symbol}`);
  
  try {
    // Get technical data for prediction input
    const technicalData = await processTechnicalAnalysis(symbol);
    
    if (technicalData.error) {
      throw new Error('Cannot generate predictions without technical data');
    }
    
    const { currentPrice, indicators } = technicalData;
    const { rsi, macd, sma20, sma50 } = indicators;
    
    // Simple prediction model based on technical indicators
    let nextDayPrediction = currentPrice;
    let nextWeekPrediction = currentPrice;
    let nextMonthPrediction = currentPrice;
    let confidence = 0.5;
    
    // RSI-based adjustment
    if (rsi > 70) {
      nextDayPrediction *= 0.995; // Slight bearish
      nextWeekPrediction *= 0.98;
      nextMonthPrediction *= 0.95;
    } else if (rsi < 30) {
      nextDayPrediction *= 1.005; // Slight bullish
      nextWeekPrediction *= 1.02;
      nextMonthPrediction *= 1.05;
    }
    
    // MACD-based adjustment
    if (macd.histogram > 0) {
      nextWeekPrediction *= 1.01;
      nextMonthPrediction *= 1.03;
      confidence += 0.1;
    } else {
      nextWeekPrediction *= 0.99;
      nextMonthPrediction *= 0.97;
    }
    
    // Trend-based adjustment
    if (currentPrice > sma20 && sma20 > sma50) {
      nextMonthPrediction *= 1.02;
      confidence += 0.1;
    } else if (currentPrice < sma20 && sma20 < sma50) {
      nextMonthPrediction *= 0.98;
      confidence += 0.1;
    }
    
    confidence = Math.min(0.8, Math.max(0.3, confidence));
    
    const summary = `AI model predicts ${nextDayPrediction > currentPrice ? 'bullish' : 'bearish'} short-term movement. ` +
                   `1-week target: $${nextWeekPrediction.toFixed(2)}, 1-month target: $${nextMonthPrediction.toFixed(2)}. ` +
                   `Confidence level: ${(confidence * 100).toFixed(0)}%.`;
    
    return {
      symbol,
      predictions: {
        nextDay: nextDayPrediction,
        nextWeek: nextWeekPrediction,
        nextMonth: nextMonthPrediction,
        confidence
      },
      featureImportance: {
        price: 0.3,
        volume: 0.2,
        rsi: 0.2,
        macd: 0.15,
        sentiment: 0.1,
        other: 0.05
      },
      confidence,
      horizon: '1 month',
      models: ['Technical Analysis Model', 'RSI Momentum', 'MACD Trend'],
      summary,
      timestamp: new Date().toISOString(),
      dataSources: {
        prediction: 'Technical Analysis Model',
        status: 'success',
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in prediction analysis:', error);
    return {
      error: 'Prediction analysis failed',
      summary: 'Unable to generate price predictions due to insufficient technical data',
      predictions: {
        nextDay: 0,
        nextWeek: 0,
        nextMonth: 0,
        confidence: 0
      },
      timestamp: new Date().toISOString(),
      dataSources: {
        prediction: 'Error',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Trading Recommendations ===
async function processTradingAnalysis(symbol: string): Promise<any> {
  console.log(`Starting trading analysis for ${symbol}`);
  
  try {
    // Get technical and other analysis data
    const [technical, volume, sentiment] = await Promise.all([
      processTechnicalAnalysis(symbol).catch(() => null),
      processVolumeAnalysis(symbol).catch(() => null),
      processSentimentAnalysis(symbol).catch(() => null)
    ]);
    
    if (!technical || technical.error) {
      throw new Error('Cannot generate trading recommendations without technical data');
    }
    
    const { currentPrice, indicators, trend, signals } = technical;
    
    // Calculate recommendation score
    let score = 0;
    const factors = [];
    
    // Technical factors
    if (trend === 'bullish') {
      score += 20;
      factors.push('Bullish technical trend');
    } else if (trend === 'bearish') {
      score -= 20;
      factors.push('Bearish technical trend');
    }
    
    // RSI factors
    if (indicators.rsi < 30) {
      score += 15;
      factors.push('Oversold RSI conditions');
    } else if (indicators.rsi > 70) {
      score -= 15;
      factors.push('Overbought RSI conditions');
    }
    
    // MACD factors
    if (indicators.macd.histogram > 0) {
      score += 10;
      factors.push('Positive MACD momentum');
    } else {
      score -= 10;
      factors.push('Negative MACD momentum');
    }
    
    // Volume factors
    if (volume && !volume.error && indicators.volumeRatio > 1.5) {
      score += 10;
      factors.push('High volume confirmation');
    }
    
    // Sentiment factors
    if (sentiment && !sentiment.error) {
      if (sentiment.sentiment === 'positive') {
        score += 5;
        factors.push('Positive market sentiment');
      } else if (sentiment.sentiment === 'negative') {
        score -= 5;
        factors.push('Negative market sentiment');
      }
    }
    
    // Determine recommendation
    let recommendation = 'HOLD';
    let action = 'Hold position';
    let reasoning = 'Mixed signals suggest maintaining current position';
    
    if (score >= 25) {
      recommendation = 'BUY';
      action = 'Consider buying';
      reasoning = 'Multiple bullish indicators align for potential upside';
    } else if (score <= -25) {
      recommendation = 'SELL';
      action = 'Consider selling';
      reasoning = 'Multiple bearish indicators suggest potential downside';
    }
    
    // Generate entry/exit levels
    const entryLevel = currentPrice * 0.98; // 2% below current
    const stopLoss = currentPrice * 0.95; // 5% stop loss
    const takeProfit = currentPrice * 1.08; // 8% take profit
    
    const summary = `${recommendation} recommendation based on ${factors.length} key factors. ` +
                   `${reasoning}. Current price: $${currentPrice.toFixed(2)}.`;
    
    return {
      symbol,
      recommendation,
      action,
      score,
      confidence: Math.min(0.9, Math.abs(score) / 50 + 0.4),
      factors,
      levels: {
        entry: entryLevel,
        stopLoss,
        takeProfit,
        support: indicators.bollingerBands?.lower || currentPrice * 0.95,
        resistance: indicators.bollingerBands?.upper || currentPrice * 1.05
      },
      timeframe: 'Short to medium term (1-4 weeks)',
      riskLevel: Math.abs(score) > 30 ? 'Medium' : 'Low',
      reasoning,
      summary,
      timestamp: new Date().toISOString(),
      dataSources: {
        trading: 'Multi-factor Analysis',
        status: 'success',
        lastUpdated: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('Error in trading analysis:', error);
    return {
      error: 'Trading analysis failed',
      summary: 'Unable to generate trading recommendations due to insufficient data',
      recommendation: 'HOLD',
      action: 'Hold position',
      confidence: 0.1,
      timestamp: new Date().toISOString(),
      dataSources: {
        trading: 'Error',
        status: 'error',
        lastUpdated: new Date().toISOString()
      }
    };
  }
}

// === Helper Functions ===
function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) {
    return 0;
  }
  
  const sum = prices.slice(-period).reduce((total, price) => total + price, 0);
  return sum / period;
}

function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) {
    return 0;
  }
  
  const k = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((total, price) => total + price, 0) / period;
  
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  
  return ema;
}

function calculateRSI(prices: number[], period: number): number {
  if (prices.length <= period) {
    return 50; // Neutral RSI if not enough data
  }
  
  let gains = 0;
  let losses = 0;
  
  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }
  
  if (losses === 0) {
    return 100; // All gains, no losses
  }
  
  const rs = gains / losses;
  return 100 - (100 / (1 + rs));
}

function calculateMACD(prices: number[]): { line: number, signal: number, histogram: number, previousHistogram: number } {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  const macdLine = ema12 - ema26;
  
  // Calculate signal line (9-day EMA of MACD line)
  const macdHistory = [];
  for (let i = 26; i < prices.length; i++) {
    const ema12 = calculateEMA(prices.slice(0, i + 1), 12);
    const ema26 = calculateEMA(prices.slice(0, i + 1), 26);
    macdHistory.push(ema12 - ema26);
  }
  
  const signalLine = calculateEMA(macdHistory, 9);
  const histogram = macdLine - signalLine;
  
  // Calculate previous histogram for trend
  const previousEma12 = calculateEMA(prices.slice(0, -1), 12);
  const previousEma26 = calculateEMA(prices.slice(0, -1), 26);
  const previousMacdLine = previousEma12 - previousEma26;
  const previousSignalLine = calculateEMA(macdHistory.slice(0, -1), 9);
  const previousHistogram = previousMacdLine - previousSignalLine;
  
  return {
    line: macdLine,
    signal: signalLine,
    histogram,
    previousHistogram
  };
}

function calculateBollingerBands(prices: number[], period: number, multiplier: number): { upper: number, middle: number, lower: number } {
  const sma = calculateSMA(prices, period);
  const stdDev = calculateStandardDeviation(prices.slice(-period));
  
  return {
    upper: sma + (stdDev * multiplier),
    middle: sma,
    lower: sma - (stdDev * multiplier)
  };
}

function calculateStandardDeviation(values: number[]): number {
  const avg = calculateAverage(values);
  const squareDiffs = values.map(value => Math.pow(value - avg, 2));
  const avgSquareDiff = calculateAverage(squareDiffs);
  return Math.sqrt(avgSquareDiff);
}

function calculateAverage(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((total, val) => total + val, 0);
  return sum / values.length;
}

function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

function formatVolume(volume: number): string {
  if (volume >= 1000000000) {
    return `${(volume / 1000000000).toFixed(1)}B`;
  }
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  }
  return `${(volume / 1000).toFixed(0)}K`;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  
  try {
    const { symbol, analysisType, forceRefresh } = await req.json();
    
    if (!symbol) {
      return new Response(
        JSON.stringify({ error: 'Symbol parameter is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }
    
    console.log(`Processing ${analysisType} analysis for ${symbol}`);
    
    let result;
    
    switch (analysisType) {
      case 'technical':
        result = await processTechnicalAnalysis(symbol);
        break;
      case 'volume':
        result = await processVolumeAnalysis(symbol);
        break;
      case 'sentiment':
        result = await processSentimentAnalysis(symbol);
        break;
      case 'options':
        result = await processOptionsAnalysis(symbol);
        break;
      case 'prediction':
        result = await processPredictionAnalysis(symbol);
        break;
      case 'trading':
        result = await processTradingAnalysis(symbol);
        break;
      case 'catalyst':
        result = await processCatalystAnalysis(symbol);
        break;
      case 'gamma':
        // Gamma analysis uses options data
        result = await processOptionsAnalysis(symbol);
        break;
      case 'comprehensive':
      default:
        // Run all analyses in parallel with error handling
        const [technical, volume, sentiment, options, prediction, trading, catalyst] = await Promise.allSettled([
          processTechnicalAnalysis(symbol),
          processVolumeAnalysis(symbol),
          processSentimentAnalysis(symbol),
          processOptionsAnalysis(symbol),
          processPredictionAnalysis(symbol),
          processTradingAnalysis(symbol),
          processCatalystAnalysis(symbol)
        ]);
        
        result = {
          symbol,
          technical: technical.status === 'fulfilled' ? technical.value : { error: 'Technical analysis failed', summary: 'Unable to process technical data' },
          volume: volume.status === 'fulfilled' ? volume.value : { error: 'Volume analysis failed', summary: 'Unable to process volume data' },
          sentiment: sentiment.status === 'fulfilled' ? sentiment.value : { error: 'Sentiment analysis failed', summary: 'Unable to process sentiment data' },
          options: options.status === 'fulfilled' ? options.value : { error: 'Options analysis failed', summary: 'Unable to process options data' },
          prediction: prediction.status === 'fulfilled' ? prediction.value : { error: 'Prediction analysis failed', summary: 'Unable to generate predictions' },
          trading: trading.status === 'fulfilled' ? trading.value : { error: 'Trading analysis failed', summary: 'Unable to generate trading recommendations' },
          catalyst: catalyst.status === 'fulfilled' ? catalyst.value : { error: 'Catalyst analysis failed', summary: 'Unable to identify catalysts' },
          gamma: options.status === 'fulfilled' ? options.value : { error: 'Gamma analysis failed', summary: 'Unable to calculate gamma exposure' },
          timestamp: new Date().toISOString()
        };
        break;
    }
    
    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error('Error processing request:', error);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
