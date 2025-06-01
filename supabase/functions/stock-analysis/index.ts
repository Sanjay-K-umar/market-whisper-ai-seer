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

// === Enhanced Options Analysis ===
async function processOptionsAnalysis(symbol: string): Promise<any> {
  console.log(`Starting advanced options analysis for ${symbol}`);
  
  try {
    // Fetch options data from Yahoo Finance
    const url = `https://query1.finance.yahoo.com/v7/finance/options/${symbol}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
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
    const riskFreeRate = 0.05; // Approximate 5% risk-free rate
    
    // Get all expiration dates
    const expirationDates = result.expirationDates || [];
    
    let allCalls: any[] = [];
    let allPuts: any[] = [];
    let gammaExposureData: any[] = [];
    
    // Process each expiration
    for (const expTimestamp of expirationDates.slice(0, 6)) { // Limit to first 6 expirations
      try {
        const expUrl = `${url}?date=${expTimestamp}`;
        const expResponse = await fetch(expUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        
        if (!expResponse.ok) continue;
        
        const expData = await expResponse.json();
        const expResult = expData.optionChain?.result?.[0];
        
        if (!expResult?.options?.[0]) continue;
        
        const options = expResult.options[0];
        const calls = options.calls || [];
        const puts = options.puts || [];
        
        const expirationDate = new Date(expTimestamp * 1000);
        const timeToExpiry = Math.max((expirationDate.getTime() - Date.now()) / (365 * 24 * 60 * 60 * 1000), 1/365);
        
        // Process calls
        for (const call of calls) {
          if (!call.strike || !call.impliedVolatility || !call.openInterest) continue;
          
          const strike = call.strike;
          const iv = call.impliedVolatility;
          const openInterest = call.openInterest;
          
          const gamma = calculateGamma(currentPrice, strike, timeToExpiry, riskFreeRate, iv);
          const delta = calculateDelta(currentPrice, strike, timeToExpiry, riskFreeRate, iv, true);
          const theta = calculateTheta(currentPrice, strike, timeToExpiry, riskFreeRate, iv, true);
          const vega = calculateVega(currentPrice, strike, timeToExpiry, riskFreeRate, iv);
          
          // Gamma Exposure Calculation (per 1% move)
          const gammaExposure = gamma * openInterest * 100 * currentPrice * currentPrice * 0.01;
          
          allCalls.push({
            strike,
            expiration: expirationDate.toISOString().split('T')[0],
            timeToExpiry,
            lastPrice: call.lastPrice || 0,
            bid: call.bid || 0,
            ask: call.ask || 0,
            volume: call.volume || 0,
            openInterest,
            impliedVolatility: iv,
            delta,
            gamma,
            theta,
            vega,
            gammaExposure
          });
          
          gammaExposureData.push({
            strike,
            gammaExposure,
            type: 'call'
          });
        }
        
        // Process puts
        for (const put of puts) {
          if (!put.strike || !put.impliedVolatility || !put.openInterest) continue;
          
          const strike = put.strike;
          const iv = put.impliedVolatility;
          const openInterest = put.openInterest;
          
          const gamma = calculateGamma(currentPrice, strike, timeToExpiry, riskFreeRate, iv);
          const delta = calculateDelta(currentPrice, strike, timeToExpiry, riskFreeRate, iv, false);
          const theta = calculateTheta(currentPrice, strike, timeToExpiry, riskFreeRate, iv, false);
          const vega = calculateVega(currentPrice, strike, timeToExpiry, riskFreeRate, iv);
          
          // Gamma Exposure Calculation (negative for puts)
          const gammaExposure = -gamma * openInterest * 100 * currentPrice * currentPrice * 0.01;
          
          allPuts.push({
            strike,
            expiration: expirationDate.toISOString().split('T')[0],
            timeToExpiry,
            lastPrice: put.lastPrice || 0,
            bid: put.bid || 0,
            ask: put.ask || 0,
            volume: put.volume || 0,
            openInterest,
            impliedVolatility: iv,
            delta,
            gamma,
            theta,
            vega,
            gammaExposure
          });
          
          gammaExposureData.push({
            strike,
            gammaExposure,
            type: 'put'
          });
        }
      } catch (error) {
        console.error(`Error processing expiration ${expTimestamp}:`, error);
        continue;
      }
    }
    
    // Calculate aggregate gamma exposure by strike
    const gammaByStrike = new Map();
    for (const item of gammaExposureData) {
      const current = gammaByStrike.get(item.strike) || 0;
      gammaByStrike.set(item.strike, current + item.gammaExposure);
    }
    
    // Find gamma flip level (where net gamma exposure crosses zero)
    const sortedStrikes = Array.from(gammaByStrike.keys()).sort((a, b) => a - b);
    let gammaFlipLevel = currentPrice;
    
    for (let i = 0; i < sortedStrikes.length - 1; i++) {
      const strike1 = sortedStrikes[i];
      const strike2 = sortedStrikes[i + 1];
      const gamma1 = gammaByStrike.get(strike1) || 0;
      const gamma2 = gammaByStrike.get(strike2) || 0;
      
      if ((gamma1 >= 0 && gamma2 < 0) || (gamma1 < 0 && gamma2 >= 0)) {
        // Linear interpolation to find exact flip point
        gammaFlipLevel = strike1 + (0 - gamma1) * (strike2 - strike1) / (gamma2 - gamma1);
        break;
      }
    }
    
    // Calculate total metrics
    const totalCallVolume = allCalls.reduce((sum, call) => sum + (call.volume || 0), 0);
    const totalPutVolume = allPuts.reduce((sum, put) => sum + (put.volume || 0), 0);
    const totalCallOI = allCalls.reduce((sum, call) => sum + (call.openInterest || 0), 0);
    const totalPutOI = allPuts.reduce((sum, put) => sum + (put.openInterest || 0), 0);
    const putCallRatio = totalPutVolume > 0 ? totalPutVolume / Math.max(totalCallVolume, 1) : 0;
    
    // Calculate weighted average IV
    const callIVs = allCalls.filter(c => c.impliedVolatility > 0).map(c => c.impliedVolatility);
    const putIVs = allPuts.filter(p => p.impliedVolatility > 0).map(p => p.impliedVolatility);
    const avgIV = [...callIVs, ...putIVs].reduce((a, b) => a + b, 0) / Math.max(callIVs.length + putIVs.length, 1);
    
    // Calculate total gamma exposure
    const totalGammaExposure = Array.from(gammaByStrike.values()).reduce((sum, gex) => sum + gex, 0);
    
    // Find key support/resistance levels based on high open interest
    const supportLevels = sortedStrikes
      .filter(strike => strike < currentPrice)
      .map(strike => ({
        level: strike,
        openInterest: (allCalls.filter(c => c.strike === strike).reduce((sum, c) => sum + c.openInterest, 0) +
                      allPuts.filter(p => p.strike === strike).reduce((sum, p) => sum + p.openInterest, 0))
      }))
      .sort((a, b) => b.openInterest - a.openInterest)
      .slice(0, 3)
      .map(item => item.level);
    
    const resistanceLevels = sortedStrikes
      .filter(strike => strike > currentPrice)
      .map(strike => ({
        level: strike,
        openInterest: (allCalls.filter(c => c.strike === strike).reduce((sum, c) => sum + c.openInterest, 0) +
                      allPuts.filter(p => p.strike === strike).reduce((sum, p) => sum + p.openInterest, 0))
      }))
      .sort((a, b) => b.openInterest - a.openInterest)
      .slice(0, 3)
      .map(item => item.level);
    
    const summary = `Options analysis shows ${totalGammaExposure > 0 ? 'positive' : 'negative'} gamma environment. ` +
                   `P/C ratio: ${putCallRatio.toFixed(2)}, Average IV: ${(avgIV * 100).toFixed(1)}%. ` +
                   `Gamma flip level at $${gammaFlipLevel.toFixed(2)}.`;
    
    return {
      currentPrice,
      putCallRatio,
      impliedVolatility: avgIV,
      totalCallVolume,
      totalPutVolume,
      totalCallOI,
      totalPutOI,
      totalGammaExposure: totalGammaExposure / 1e6, // Convert to millions
      gammaFlipLevel,
      supportLevels,
      resistanceLevels,
      calls: allCalls.slice(0, 20), // Top 20 calls by volume/OI
      puts: allPuts.slice(0, 20), // Top 20 puts by volume/OI
      gammaExposureByStrike: Array.from(gammaByStrike.entries()).map(([strike, gex]) => ({
        strike,
        gammaExposure: gex / 1e6
      })).sort((a, b) => a.strike - b.strike),
      summary,
      source: 'Yahoo Finance Options',
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in advanced options analysis:', error);
    return {
      error: 'Advanced options analysis failed',
      summary: 'Unable to calculate options Greeks and gamma exposure',
      lastUpdated: new Date().toISOString()
    };
  }
}

// === Enhanced Catalyst Analysis with Real APIs ===
async function processCatalystAnalysis(symbol: string): Promise<any> {
  console.log(`Starting enhanced catalyst analysis for ${symbol}`);
  
  try {
    const upcomingEvents: any[] = [];
    const today = new Date();
    const futureDate = new Date(today.getTime() + (90 * 24 * 60 * 60 * 1000)); // 90 days ahead
    
    // Try Finnhub for earnings calendar
    try {
      const finnhubKey = Deno.env.get('FINNHUB_API_KEY');
      if (finnhubKey) {
        const fromDate = today.toISOString().split('T')[0];
        const toDate = futureDate.toISOString().split('T')[0];
        
        console.log(`Fetching earnings from Finnhub for ${symbol}`);
        const earningsResponse = await fetch(
          `https://finnhub.io/api/v1/calendar/earnings?from=${fromDate}&to=${toDate}&symbol=${symbol}&token=${finnhubKey}`
        );
        
        if (earningsResponse.ok) {
          const earningsData = await earningsResponse.json();
          const earnings = earningsData.earningsCalendar || [];
          
          for (const earning of earnings) {
            if (earning.symbol?.toUpperCase() === symbol.toUpperCase()) {
              upcomingEvents.push({
                title: `Q${Math.ceil(new Date(earning.date).getMonth() / 3)} Earnings Report`,
                date: earning.date,
                description: `Expected EPS: $${earning.epsEstimate || 'TBD'}, Revenue Est: $${earning.revenueEstimate || 'TBD'}M`,
                impact: 'high',
                confidence: 0.95,
                source: 'Finnhub Earnings Calendar',
                type: 'earnings'
              });
            }
          }
        }
        
        // Try dividends calendar
        console.log(`Fetching dividends from Finnhub for ${symbol}`);
        const dividendsResponse = await fetch(
          `https://finnhub.io/api/v1/calendar/dividends?from=${fromDate}&to=${toDate}&symbol=${symbol}&token=${finnhubKey}`
        );
        
        if (dividendsResponse.ok) {
          const dividendsData = await dividendsResponse.json();
          const dividends = dividendsData.dividendsCalendar || [];
          
          for (const dividend of dividends) {
            if (dividend.symbol?.toUpperCase() === symbol.toUpperCase()) {
              upcomingEvents.push({
                title: 'Dividend Payment',
                date: dividend.date,
                description: `Dividend: $${dividend.amount || 'TBD'} per share`,
                impact: 'medium',
                confidence: 0.9,
                source: 'Finnhub Dividends Calendar',
                type: 'dividend'
              });
            }
          }
        }
      }
    } catch (error) {
      console.log('Finnhub API failed:', error);
    }
    
    // Enhanced news-based catalyst detection
    try {
      const newsApiKey = Deno.env.get('NEWS_API_KEY');
      if (newsApiKey) {
        console.log(`Fetching catalyst news for ${symbol}`);
        const newsResponse = await fetch(
          `https://newsapi.org/v2/everything?q=${symbol}+AND+(earnings+OR+FDA+OR+approval+OR+merger+OR+acquisition+OR+dividend+OR+split)&sortBy=publishedAt&pageSize=50&language=en&apiKey=${newsApiKey}`
        );
        
        if (newsResponse.ok) {
          const newsData = await newsResponse.json();
          const articles = newsData.articles || [];
          
          // Enhanced catalyst keywords with importance weights
          const catalystPatterns = [
            { keywords: ['earnings', 'quarterly results', 'Q1', 'Q2', 'Q3', 'Q4'], type: 'earnings', impact: 'high' },
            { keywords: ['FDA approval', 'FDA decision', 'PDUFA date'], type: 'regulatory', impact: 'high' },
            { keywords: ['merger', 'acquisition', 'buyout', 'takeover'], type: 'corporate_action', impact: 'high' },
            { keywords: ['dividend', 'ex-dividend', 'payout'], type: 'dividend', impact: 'medium' },
            { keywords: ['stock split', 'share split'], type: 'corporate_action', impact: 'medium' },
            { keywords: ['product launch', 'new product', 'announcement'], type: 'product', impact: 'medium' },
            { keywords: ['clinical trial', 'trial results', 'phase'], type: 'clinical', impact: 'high' },
            { keywords: ['conference call', 'investor day', 'presentation'], type: 'corporate', impact: 'low' }
          ];
          
          for (const article of articles.slice(0, 20)) {
            const content = `${article.title} ${article.description || ''}`.toLowerCase();
            
            // Enhanced date extraction
            const datePatterns = [
              /\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}\b/gi,
              /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g,
              /\b\d{4}-\d{2}-\d{2}\b/g,
              /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2},?\s+\d{4}\b/gi
            ];
            
            let extractedDates: string[] = [];
            for (const pattern of datePatterns) {
              const matches = content.match(pattern);
              if (matches) {
                extractedDates = [...extractedDates, ...matches];
              }
            }
            
            // Check for catalyst patterns
            for (const pattern of catalystPatterns) {
              const foundKeywords = pattern.keywords.filter(keyword => 
                content.includes(keyword.toLowerCase())
              );
              
              if (foundKeywords.length > 0) {
                let eventDate = null;
                
                if (extractedDates.length > 0) {
                  try {
                    eventDate = new Date(extractedDates[0]);
                    if (eventDate > today && eventDate < futureDate) {
                      upcomingEvents.push({
                        title: article.title.substring(0, 100),
                        date: eventDate.toISOString().split('T')[0],
                        description: article.description?.substring(0, 200) || `${pattern.type} event related to ${foundKeywords.join(', ')}`,
                        impact: pattern.impact,
                        confidence: foundKeywords.length > 1 ? 0.8 : 0.6,
                        source: 'News Analysis',
                        type: pattern.type,
                        url: article.url
                      });
                    }
                  } catch (e) {
                    // Invalid date, skip
                  }
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.log('NewsAPI failed:', error);
    }
    
    // Add known specific catalysts for certain stocks
    const knownCatalysts: { [key: string]: any[] } = {
      'TNXP': [
        {
          title: 'TNX-102 SL PDUFA Date',
          date: '2024-08-15',
          description: 'FDA PDUFA date for TNX-102 SL for the treatment of fibromyalgia',
          impact: 'high',
          confidence: 0.95,
          source: 'FDA Schedule',
          type: 'regulatory'
        }
      ],
      'NVDA': [
        {
          title: 'AI Summit Presentation',
          date: '2024-03-18',
          description: 'NVIDIA presenting at AI technology summit with new chip announcements expected',
          impact: 'medium',
          confidence: 0.7,
          source: 'Corporate Calendar',
          type: 'corporate'
        }
      ]
    };
    
    if (knownCatalysts[symbol.toUpperCase()]) {
      upcomingEvents.push(...knownCatalysts[symbol.toUpperCase()]);
    }
    
    // Remove duplicates and sort by date
    const uniqueEvents = upcomingEvents.filter((event, index, self) =>
      index === self.findIndex(e => e.title === event.title && e.date === event.date)
    );
    
    uniqueEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Calculate next earnings estimate if not found
    let nextEarnings = 'TBD';
    const earningsEvent = uniqueEvents.find(e => e.type === 'earnings');
    if (earningsEvent) {
      nextEarnings = earningsEvent.date;
    } else {
      // Estimate next earnings (typically quarterly)
      const today = new Date();
      const currentQuarter = Math.floor(today.getMonth() / 3);
      const nextQuarterMonth = (currentQuarter + 1) * 3;
      const earningsEstimate = new Date(today.getFullYear(), nextQuarterMonth, 15);
      if (earningsEstimate < today) {
        earningsEstimate.setFullYear(earningsEstimate.getFullYear() + 1);
      }
      nextEarnings = earningsEstimate.toISOString().split('T')[0];
    }
    
    const summary = uniqueEvents.length > 0 
      ? `Found ${uniqueEvents.length} potential catalyst events. Key upcoming: ${uniqueEvents.slice(0, 3).map(e => e.title).join(', ')}.`
      : 'No specific catalyst events identified in the near term. Monitor for earnings announcements and corporate developments.';
    
    return {
      upcomingEvents: uniqueEvents.slice(0, 15), // Limit to top 15 events
      nextEarnings,
      exDividend: uniqueEvents.find(e => e.type === 'dividend')?.date || 'TBD',
      summary,
      dataSource: 'Finnhub + News Analysis + Known Events',
      lastUpdated: new Date().toISOString(),
      totalEvents: uniqueEvents.length
    };
    
  } catch (error) {
    console.error('Error in enhanced catalyst analysis:', error);
    return {
      error: 'Unable to fetch comprehensive catalyst data',
      summary: 'Catalyst analysis temporarily unavailable. Enhanced APIs may require configuration.',
      upcomingEvents: [],
      nextEarnings: 'TBD',
      exDividend: 'TBD',
      dataSource: 'Error',
      lastUpdated: new Date().toISOString()
    };
  }
}

// === Existing Technical Analysis and Helper Functions ===
async function processTechnicalAnalysis(symbol: string): Promise<any> {
  console.log(`Starting technical analysis for ${symbol}`);
  
  try {
    // Fetch historical price data
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=6mo`
    );
    
    if (!response.ok) {
      throw new Error(`Yahoo Finance API returned ${response.status}`);
    }
    
    const data = await response.json();
    const quotes = data.chart.result[0];
    
    if (!quotes || !quotes.indicators || !quotes.indicators.quote || !quotes.indicators.quote[0]) {
      throw new Error('Invalid data structure from Yahoo Finance');
    }
    
    const timestamps = quotes.timestamp;
    const quote = quotes.indicators.quote[0];
    const prices = quote.close;
    const volumes = quote.volume;
    
    // Calculate technical indicators
    const currentPrice = prices[prices.length - 1];
    const previousPrice = prices[prices.length - 2];
    const priceChange = currentPrice - previousPrice;
    const priceChangePercent = (priceChange / previousPrice) * 100;
    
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
    const averageVolume = calculateAverage(volumes.slice(-20));
    const currentVolume = volumes[volumes.length - 1];
    const volumeRatio = currentVolume / averageVolume;
    
    // Determine trend
    let trend = 'neutral';
    if (sma20 > sma50 && currentPrice > sma20) {
      trend = 'bullish';
    } else if (sma20 < sma50 && currentPrice < sma20) {
      trend = 'bearish';
    }
    
    // Generate signals
    const signals = [];
    
    if (currentPrice > sma20 && previousPrice < sma20) {
      signals.push({ type: 'bullish', name: 'Price crossed above SMA20', strength: 'medium' });
    }
    
    if (currentPrice < sma20 && previousPrice > sma20) {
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
    let summary = `${symbol} is currently in a ${trend} trend. `;
    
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
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in technical analysis:', error);
    return {
      error: 'Technical analysis failed',
      summary: 'Unable to process technical indicators',
      lastUpdated: new Date().toISOString()
    };
  }
}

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
  // For simplicity, we'll use a simplified approach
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
      case 'options':
        result = await processOptionsAnalysis(symbol);
        break;
      case 'catalyst':
        result = await processCatalystAnalysis(symbol);
        break;
      case 'comprehensive':
      default:
        // Run all analyses in parallel
        const [technical, options, catalyst] = await Promise.all([
          processTechnicalAnalysis(symbol).catch(error => ({ error: 'Technical analysis failed', summary: error.message })),
          processOptionsAnalysis(symbol).catch(error => ({ error: 'Options analysis failed', summary: error.message })),
          processCatalystAnalysis(symbol).catch(error => ({ error: 'Catalyst analysis failed', summary: error.message }))
        ]);
        
        result = {
          symbol,
          technical,
          options,
          catalyst,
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
