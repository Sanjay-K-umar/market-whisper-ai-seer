import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

async function processSentimentAnalysis(symbol: string): Promise<any> {
  console.log(`Starting sentiment analysis for ${symbol}`);
  
  try {
    // Fetch news articles
    const newsResponse = await fetch(
      `https://newsapi.org/v2/everything?q=${symbol}&sortBy=publishedAt&pageSize=10&language=en&apiKey=${Deno.env.get('NEWS_API_KEY')}`
    );
    
    if (!newsResponse.ok) {
      throw new Error(`News API returned ${newsResponse.status}`);
    }
    
    const newsData = await newsResponse.json();
    const articles = newsData.articles || [];
    
    if (articles.length === 0) {
      return {
        sentiment: 'neutral',
        score: 0.5,
        articles: [],
        summary: `No recent news found for ${symbol}.`,
        lastUpdated: new Date().toISOString()
      };
    }
    
    // Process articles for sentiment
    const processedArticles = articles.map((article: any) => {
      // Simple sentiment analysis based on keywords
      const text = `${article.title} ${article.description || ''}`.toLowerCase();
      
      const positiveKeywords = ['surge', 'jump', 'rise', 'gain', 'positive', 'bullish', 'upgrade', 'beat', 'growth', 'profit', 'success', 'strong', 'opportunity'];
      const negativeKeywords = ['fall', 'drop', 'decline', 'loss', 'negative', 'bearish', 'downgrade', 'miss', 'weak', 'risk', 'concern', 'warning', 'trouble'];
      
      let positiveCount = 0;
      let negativeCount = 0;
      
      positiveKeywords.forEach(keyword => {
        if (text.includes(keyword)) positiveCount++;
      });
      
      negativeKeywords.forEach(keyword => {
        if (text.includes(keyword)) negativeCount++;
      });
      
      let sentimentScore = 0.5; // Neutral by default
      let sentiment = 'neutral';
      
      if (positiveCount > negativeCount) {
        sentimentScore = 0.5 + (positiveCount - negativeCount) * 0.1;
        sentiment = 'positive';
      } else if (negativeCount > positiveCount) {
        sentimentScore = 0.5 - (negativeCount - positiveCount) * 0.1;
        sentiment = 'negative';
      }
      
      // Ensure score is between 0 and 1
      sentimentScore = Math.max(0, Math.min(1, sentimentScore));
      
      return {
        title: article.title,
        description: article.description,
        url: article.url,
        publishedAt: article.publishedAt,
        source: article.source.name,
        sentiment,
        score: sentimentScore
      };
    });
    
    // Calculate overall sentiment
    const totalScore = processedArticles.reduce((sum: number, article: any) => sum + article.score, 0);
    const averageScore = totalScore / processedArticles.length;
    
    let overallSentiment = 'neutral';
    if (averageScore > 0.6) overallSentiment = 'positive';
    if (averageScore < 0.4) overallSentiment = 'negative';
    
    // Generate summary
    let summary = `Based on analysis of ${processedArticles.length} recent news articles, the overall sentiment for ${symbol} is ${overallSentiment}. `;
    
    const positiveArticles = processedArticles.filter((a: any) => a.sentiment === 'positive');
    const negativeArticles = processedArticles.filter((a: any) => a.sentiment === 'negative');
    
    summary += `${positiveArticles.length} articles have positive sentiment, while ${negativeArticles.length} articles have negative sentiment. `;
    
    if (positiveArticles.length > 0) {
      summary += `Recent positive news includes: "${positiveArticles[0].title}". `;
    }
    
    if (negativeArticles.length > 0) {
      summary += `Recent negative news includes: "${negativeArticles[0].title}". `;
    }
    
    return {
      sentiment: overallSentiment,
      score: averageScore,
      articles: processedArticles,
      summary,
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in sentiment analysis:', error);
    return {
      error: 'Sentiment analysis failed',
      summary: 'Unable to process news sentiment',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processCatalystAnalysis(symbol: string): Promise<any> {
  console.log(`Starting catalyst analysis for ${symbol}`);
  
  try {
    // Fetch news articles for catalyst analysis
    let articles: any[] = [];
    
    // Try NewsAPI first
    try {
      console.log(`Fetching news from NewsAPI for ${symbol}`);
      const newsResponse = await fetch(
        `https://newsapi.org/v2/everything?q=${symbol}&sortBy=publishedAt&pageSize=50&language=en&apiKey=${Deno.env.get('NEWS_API_KEY')}`
      );
      
      if (newsResponse.ok) {
        const newsData = await newsResponse.json();
        articles = newsData.articles || [];
      }
    } catch (error) {
      console.log('NewsAPI failed, continuing with other sources');
    }

    // Known catalyst database for specific stocks
    const knownCatalysts: { [key: string]: any[] } = {
      'TNXP': [
        {
          title: 'PDUFA Date for TNX-102 SL',
          date: '2024-08-15',
          description: 'FDA PDUFA date for TNX-102 SL for the treatment of fibromyalgia',
          impact: 'high',
          confidence: 0.95,
          source: 'FDA Schedule'
        }
      ],
      'NVDA': [
        {
          title: 'Q3 2024 Earnings Report',
          date: '2024-02-21',
          description: 'Quarterly earnings announcement with AI chip demand focus',
          impact: 'high',
          confidence: 0.9,
          source: 'Corporate Calendar'
        }
      ]
    };

    // Process articles to find catalyst-related content
    const catalystKeywords = [
      'earnings', 'FDA approval', 'PDUFA', 'clinical trial', 'results',
      'merger', 'acquisition', 'dividend', 'split', 'conference',
      'presentation', 'announcement', 'launch', 'IPO', 'spin-off',
      'regulatory approval', 'patent', 'partnership', 'deal'
    ];

    const upcomingEvents: any[] = [];
    
    // Add known catalysts for this symbol
    if (knownCatalysts[symbol.toUpperCase()]) {
      upcomingEvents.push(...knownCatalysts[symbol.toUpperCase()]);
    }

    // Analyze articles for potential catalysts
    for (const article of articles.slice(0, 20)) {
      const content = `${article.title} ${article.description || ''}`.toLowerCase();
      
      // Check for catalyst keywords
      const foundKeywords = catalystKeywords.filter(keyword => 
        content.includes(keyword.toLowerCase())
      );
      
      if (foundKeywords.length > 0) {
        // Extract potential dates from content
        const dateRegex = /(\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}\b)|(\b\d{1,2}\/\d{1,2}\/\d{4}\b)|(\b\d{4}-\d{2}-\d{2}\b)/gi;
        const dates = content.match(dateRegex);
        
        if (dates && dates.length > 0) {
          const eventDate = new Date(dates[0]);
          const today = new Date();
          
          // Only include future events within the next 12 months
          if (eventDate > today && eventDate < new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000)) {
            upcomingEvents.push({
              title: article.title,
              date: eventDate.toISOString().split('T')[0],
              description: article.description || `Event related to ${foundKeywords.join(', ')}`,
              impact: foundKeywords.some(k => ['earnings', 'FDA approval', 'merger', 'acquisition'].includes(k)) ? 'high' : 'medium',
              confidence: foundKeywords.length > 1 ? 0.8 : 0.6,
              source: 'News Analysis'
            });
          }
        }
      }
    }

    // Generate earnings estimates
    const today = new Date();
    const nextQuarter = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3 + 3, 1);
    const earningsDate = new Date(nextQuarter.getTime() + (15 * 24 * 60 * 60 * 1000)); // Approximate earnings date
    
    // Add estimated earnings if not already present
    const hasEarnings = upcomingEvents.some(event => 
      event.title.toLowerCase().includes('earnings')
    );
    
    if (!hasEarnings) {
      upcomingEvents.push({
        title: 'Estimated Quarterly Earnings',
        date: earningsDate.toISOString().split('T')[0],
        description: 'Estimated quarterly earnings announcement date',
        impact: 'high',
        confidence: 0.7,
        source: 'Estimation'
      });
    }

    // Sort events by date
    upcomingEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const summary = upcomingEvents.length > 0 
      ? `Found ${upcomingEvents.length} potential catalyst events. Key upcoming events include ${upcomingEvents.slice(0, 3).map(e => e.title).join(', ')}.`
      : 'No specific catalyst events identified in the near term. Monitor for earnings announcements and industry developments.';

    return {
      upcomingEvents: upcomingEvents.slice(0, 10), // Limit to top 10 events
      nextEarnings: upcomingEvents.find(e => e.title.toLowerCase().includes('earnings'))?.date || 'TBD',
      exDividend: 'TBD', // Would need dividend API for accurate data
      summary,
      dataSource: 'News Analysis + Known Events',
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in catalyst analysis:', error);
    return {
      error: 'Unable to fetch catalyst data',
      summary: 'Catalyst analysis temporarily unavailable. Check back later for upcoming events.',
      upcomingEvents: [],
      nextEarnings: 'TBD',
      exDividend: 'TBD',
      dataSource: 'Error',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processOptionsAnalysis(symbol: string): Promise<any> {
  console.log(`Starting options analysis for ${symbol}`);
  
  try {
    // First try Yahoo Finance options
    console.log(`Fetching Yahoo Finance options data for ${symbol}`);
    let optionsData = await fetchYahooOptionsData(symbol);
    
    if (optionsData.error) {
      console.log(`Trying alternative options data sources for ${symbol}`);
      // Here you could add other options data sources
      optionsData = {
        error: 'Options data temporarily unavailable',
        summary: 'Unable to fetch options data from available sources',
        source: 'Multiple Sources (Failed)',
        dataSources: {
          options: 'Yahoo Finance (Failed)',
          status: 'error'
        }
      };
    }
    
    return {
      ...optionsData,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in options analysis:', error);
    return {
      error: 'Options analysis failed',
      summary: 'Unable to process options data',
      source: 'Error',
      dataSources: {
        options: 'Error',
        status: 'error'
      },
      timestamp: new Date().toISOString()
    };
  }
}

async function fetchYahooOptionsData(symbol: string): Promise<any> {
  try {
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
    const options = result.options?.[0];
    
    if (!options) {
      return {
        error: 'No options contracts available for this symbol',
        currentPrice: quote?.regularMarketPrice || 0,
        source: 'Yahoo Finance'
      };
    }

    const calls = options.calls || [];
    const puts = options.puts || [];
    
    // Calculate aggregated metrics
    const totalCallVolume = calls.reduce((sum: number, call: any) => sum + (call.volume || 0), 0);
    const totalPutVolume = puts.reduce((sum: number, put: any) => sum + (put.volume || 0), 0);
    const totalCallOI = calls.reduce((sum: number, call: any) => sum + (call.openInterest || 0), 0);
    const totalPutOI = puts.reduce((sum: number, put: any) => sum + (put.openInterest || 0), 0);
    
    const putCallRatio = totalPutVolume > 0 ? totalPutVolume / Math.max(totalCallVolume, 1) : 0;
    
    // Calculate weighted average implied volatility
    const callIVs = calls.filter((c: any) => c.impliedVolatility).map((c: any) => c.impliedVolatility);
    const putIVs = puts.filter((p: any) => p.impliedVolatility).map((p: any) => p.impliedVolatility);
    const allIVs = [...callIVs, ...putIVs];
    const avgImpliedVolatility = allIVs.length > 0 ? allIVs.reduce((a, b) => a + b, 0) / allIVs.length : 0;

    // Get expiration dates
    const expirationDates = result.expirationDates?.map((timestamp: number) => 
      new Date(timestamp * 1000).toISOString().split('T')[0]
    ) || [];

    return {
      currentPrice: quote?.regularMarketPrice || 0,
      putCallRatio,
      impliedVolatility: avgImpliedVolatility,
      totalCallVolume,
      totalPutVolume,
      totalCallOI,
      totalPutOI,
      callsCount: calls.length,
      putsCount: puts.length,
      calls: calls.slice(0, 10).map((call: any) => ({
        strike: call.strike,
        lastPrice: call.lastPrice,
        bid: call.bid,
        ask: call.ask,
        volume: call.volume,
        openInterest: call.openInterest,
        impliedVolatility: call.impliedVolatility
      })),
      puts: puts.slice(0, 10).map((put: any) => ({
        strike: put.strike,
        lastPrice: put.lastPrice,
        bid: put.bid,
        ask: put.ask,
        volume: put.volume,
        openInterest: put.openInterest,
        impliedVolatility: put.impliedVolatility
      })),
      expirationDates,
      source: 'Yahoo Finance',
      summary: `Options analysis shows ${putCallRatio > 1 ? 'bearish' : 'bullish'} sentiment with P/C ratio of ${putCallRatio.toFixed(2)}. Average IV: ${(avgImpliedVolatility * 100).toFixed(1)}%`,
      dataSources: {
        options: 'Yahoo Finance',
        status: 'success'
      }
    };
    
  } catch (error) {
    console.error('Yahoo options fetch error:', error);
    throw error;
  }
}

async function processVolumeAnalysis(symbol: string): Promise<any> {
  console.log(`Starting volume analysis for ${symbol}`);
  
  try {
    // Fetch historical price and volume data
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=3mo`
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
    const volumes = quote.volume;
    const prices = quote.close;
    
    // Calculate volume metrics
    const currentVolume = volumes[volumes.length - 1];
    const previousVolume = volumes[volumes.length - 2];
    const volumeChange = currentVolume - previousVolume;
    const volumeChangePercent = (volumeChange / previousVolume) * 100;
    
    // Calculate average volumes
    const avg5DayVolume = calculateAverage(volumes.slice(-5));
    const avg20DayVolume = calculateAverage(volumes.slice(-20));
    const avg50DayVolume = calculateAverage(volumes.slice(-50));
    
    // Calculate relative volume
    const relativeVolume = currentVolume / avg20DayVolume;
    
    // Identify volume spikes
    const volumeSpikes = [];
    for (let i = volumes.length - 20; i < volumes.length; i++) {
      if (volumes[i] > avg20DayVolume * 2) {
        volumeSpikes.push({
          date: new Date(timestamps[i] * 1000).toISOString().split('T')[0],
          volume: volumes[i],
          ratio: volumes[i] / avg20DayVolume
        });
      }
    }
    
    // Analyze volume trend
    let volumeTrend = 'stable';
    if (avg5DayVolume > avg20DayVolume * 1.5) {
      volumeTrend = 'increasing';
    } else if (avg5DayVolume < avg20DayVolume * 0.5) {
      volumeTrend = 'decreasing';
    }
    
    // Analyze price-volume relationship
    const priceVolumeRelationship = [];
    for (let i = volumes.length - 10; i < volumes.length; i++) {
      const priceChange = prices[i] - prices[i - 1];
      const volumeRatio = volumes[i] / avg20DayVolume;
      
      if (Math.abs(priceChange) > 0.01 * prices[i - 1] && volumeRatio > 1.5) {
        priceVolumeRelationship.push({
          date: new Date(timestamps[i] * 1000).toISOString().split('T')[0],
          priceChange: priceChange,
          volumeRatio: volumeRatio,
          significant: volumeRatio > 2
        });
      }
    }
    
    // Determine volume strength
    let volumeStrength = 'normal';
    if (relativeVolume > 2) {
      volumeStrength = 'very high';
    } else if (relativeVolume > 1.5) {
      volumeStrength = 'high';
    } else if (relativeVolume < 0.5) {
      volumeStrength = 'low';
    }
    
    // Generate summary
    let summary = `${symbol} is currently trading with ${volumeStrength} volume (${relativeVolume.toFixed(2)}x average). `;
    
    if (volumeSpikes.length > 0) {
      summary += `There have been ${volumeSpikes.length} significant volume spikes in the last 20 days. `;
    }
    
    if (volumeTrend !== 'stable') {
      summary += `Overall volume trend is ${volumeTrend}. `;
    }
    
    if (priceVolumeRelationship.length > 0) {
      const significant = priceVolumeRelationship.filter(r => r.significant);
      if (significant.length > 0) {
        summary += `There have been ${significant.length} instances of significant price movement on high volume recently. `;
      }
    }
    
    // Return analysis results
    return {
      currentVolume,
      volumeChange,
      volumeChangePercent,
      avg5DayVolume,
      avg20DayVolume,
      avg50DayVolume,
      relativeVolume,
      volumeSpikes,
      volumeTrend,
      priceVolumeRelationship,
      volumeAnalysis: {
        strength: volumeStrength,
        trend: volumeTrend
      },
      summary,
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in volume analysis:', error);
    return {
      error: 'Volume analysis failed',
      summary: 'Unable to process volume data',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processPredictionAnalysis(symbol: string): Promise<any> {
  console.log(`Starting prediction analysis for ${symbol}`);
  
  try {
    // Fetch historical price data for prediction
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
    
    // Get current price and calculate basic metrics
    const currentPrice = prices[prices.length - 1];
    
    // Calculate simple moving averages
    const sma20 = calculateSMA(prices, 20);
    const sma50 = calculateSMA(prices, 50);
    const sma200 = calculateSMA(prices, 200);
    
    // Calculate volatility (standard deviation of returns)
    const returns = [];
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }
    
    const volatility = calculateStandardDeviation(returns) * Math.sqrt(252); // Annualized
    
    // Simple prediction model based on recent trend and volatility
    const recentTrend = (prices[prices.length - 1] - prices[prices.length - 20]) / prices[prices.length - 20];
    
    // Generate price targets
    const shortTermTarget = currentPrice * (1 + recentTrend * 0.5);
    const mediumTermTarget = currentPrice * (1 + recentTrend);
    
    // Generate prediction ranges based on volatility
    const dailyVolatility = volatility / Math.sqrt(252);
    const weeklyVolatility = dailyVolatility * Math.sqrt(5);
    const monthlyVolatility = dailyVolatility * Math.sqrt(21);
    
    const nextDayRange = {
      low: currentPrice * (1 - dailyVolatility),
      high: currentPrice * (1 + dailyVolatility)
    };
    
    const nextWeekRange = {
      low: currentPrice * (1 - weeklyVolatility),
      high: currentPrice * (1 + weeklyVolatility)
    };
    
    const nextMonthRange = {
      low: currentPrice * (1 - monthlyVolatility),
      high: currentPrice * (1 + monthlyVolatility)
    };
    
    // Determine trend strength
    let trendStrength = 'weak';
    const trendMagnitude = Math.abs(recentTrend);
    
    if (trendMagnitude > 0.1) {
      trendStrength = 'strong';
    } else if (trendMagnitude > 0.05) {
      trendStrength = 'moderate';
    }
    
    // Determine support and resistance levels
    const supportLevels = [];
    const resistanceLevels = [];
    
    // Simple algorithm to find support/resistance
    const pricePoints = [];
    for (let i = 0; i < prices.length; i++) {
      pricePoints.push({
        price: prices[i],
        volume: volumes[i]
      });
    }
    
    // Group prices into bins
    const binSize = currentPrice * 0.01; // 1% bins
    const priceBins: { [key: string]: number } = {};
    
    for (const point of pricePoints) {
      const binIndex = Math.floor(point.price / binSize);
      if (!priceBins[binIndex]) {
        priceBins[binIndex] = 0;
      }
      priceBins[binIndex] += point.volume;
    }
    
    // Find high-volume price levels
    const sortedBins = Object.entries(priceBins)
      .map(([bin, volume]) => ({
        price: parseInt(bin) * binSize,
        volume
      }))
      .sort((a, b) => b.volume - a.volume);
    
    // Take top 3 as support/resistance
    for (let i = 0; i < Math.min(3, sortedBins.length); i++) {
      const level = sortedBins[i].price;
      if (level < currentPrice) {
        supportLevels.push(level);
      } else {
        resistanceLevels.push(level);
      }
    }
    
    // Add SMA levels as support/resistance
    if (sma20 < currentPrice) supportLevels.push(sma20);
    else resistanceLevels.push(sma20);
    
    if (sma50 < currentPrice) supportLevels.push(sma50);
    else resistanceLevels.push(sma50);
    
    if (sma200 < currentPrice) supportLevels.push(sma200);
    else resistanceLevels.push(sma200);
    
    // Sort levels
    supportLevels.sort((a, b) => b - a); // Descending (closest first)
    resistanceLevels.sort((a, b) => a - b); // Ascending (closest first)
    
    // Generate summary
    let summary = `Based on recent price action, ${symbol} is in a ${recentTrend >= 0 ? 'positive' : 'negative'} trend of ${trendStrength} strength. `;
    
    summary += `Short-term price target: $${shortTermTarget.toFixed(2)}. `;
    
    if (supportLevels.length > 0) {
      summary += `Nearest support level: $${supportLevels[0].toFixed(2)}. `;
    }
    
    if (resistanceLevels.length > 0) {
      summary += `Nearest resistance level: $${resistanceLevels[0].toFixed(2)}. `;
    }
    
    summary += `Expected volatility: ${(volatility * 100).toFixed(1)}% annualized. `;
    
    // Return prediction results
    return {
      currentPrice,
      trend: {
        direction: recentTrend >= 0 ? 'positive' : 'negative',
        magnitude: trendMagnitude,
        strength: trendStrength
      },
      targets: {
        shortTerm: shortTermTarget,
        mediumTerm: mediumTermTarget
      },
      ranges: {
        nextDay: nextDayRange,
        nextWeek: nextWeekRange,
        nextMonth: nextMonthRange
      },
      volatility,
      supportLevels: supportLevels.slice(0, 3),
      resistanceLevels: resistanceLevels.slice(0, 3),
      summary,
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in prediction analysis:', error);
    return {
      error: 'Prediction analysis failed',
      summary: 'Unable to generate price predictions',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processGammaAnalysis(symbol: string): Promise<any> {
  console.log(`Starting gamma analysis for ${symbol}`);
  
  try {
    // This is a simplified gamma analysis since real gamma exposure data
    // requires specialized options data that's not freely available
    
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
    
    if (!result || !result.options || !result.options[0]) {
      throw new Error('No options data available');
    }

    const quote = result.quote;
    const currentPrice = quote?.regularMarketPrice || 0;
    const options = result.options[0];
    const calls = options.calls || [];
    const puts = options.puts || [];
    
    // Calculate approximate gamma exposure at different price levels
    const priceLevels = [];
    const step = currentPrice * 0.01; // 1% steps
    
    for (let price = currentPrice * 0.9; price <= currentPrice * 1.1; price += step) {
      let totalGamma = 0;
      
      // Simplified gamma calculation
      for (const call of calls) {
        if (!call.impliedVolatility || !call.openInterest) continue;
        
        // Very simplified gamma approximation
        const strike = call.strike;
        const daysToExpiry = 30; // Assumption
        const iv = call.impliedVolatility;
        
        // Simplified Black-Scholes gamma approximation
        const diffPercent = Math.abs(price - strike) / strike;
        let gamma = 0;
        
        if (diffPercent < 0.05) { // Near the money
          gamma = (1 / (strike * iv * Math.sqrt(daysToExpiry / 365))) * 
                 Math.exp(-0.5 * Math.pow((Math.log(price / strike) / (iv * Math.sqrt(daysToExpiry / 365))), 2));
        } else {
          gamma = (1 / (strike * iv * Math.sqrt(daysToExpiry / 365))) * 
                 Math.exp(-2 * Math.pow((Math.log(price / strike) / (iv * Math.sqrt(daysToExpiry / 365))), 2));
        }
        
        totalGamma += gamma * call.openInterest * 100; // Multiply by contract size
      }
      
      // Add put gamma (negative)
      for (const put of puts) {
        if (!put.impliedVolatility || !put.openInterest) continue;
        
        const strike = put.strike;
        const daysToExpiry = 30; // Assumption
        const iv = put.impliedVolatility;
        
        // Simplified Black-Scholes gamma approximation (same for puts)
        const diffPercent = Math.abs(price - strike) / strike;
        let gamma = 0;
        
        if (diffPercent < 0.05) { // Near the money
          gamma = (1 / (strike * iv * Math.sqrt(daysToExpiry / 365))) * 
                 Math.exp(-0.5 * Math.pow((Math.log(price / strike) / (iv * Math.sqrt(daysToExpiry / 365))), 2));
        } else {
          gamma = (1 / (strike * iv * Math.sqrt(daysToExpiry / 365))) * 
                 Math.exp(-2 * Math.pow((Math.log(price / strike) / (iv * Math.sqrt(daysToExpiry / 365))), 2));
        }
        
        totalGamma -= gamma * put.openInterest * 100; // Negative gamma for puts
      }
      
      priceLevels.push({
        price: price,
        gamma: totalGamma
      });
    }
    
    // Find gamma flip levels
    const flipLevels = [];
    for (let i = 1; i < priceLevels.length; i++) {
      if ((priceLevels[i].gamma >= 0 && priceLevels[i-1].gamma < 0) || 
          (priceLevels[i].gamma <= 0 && priceLevels[i-1].gamma > 0)) {
        // Linear interpolation to find the exact flip point
        const x1 = priceLevels[i-1].price;
        const y1 = priceLevels[i-1].gamma;
        const x2 = priceLevels[i].price;
        const y2 = priceLevels[i].gamma;
        
        const flipPrice = x1 + (0 - y1) * (x2 - x1) / (y2 - y1);
        
        flipLevels.push(flipPrice);
      }
    }
    
    // Find max gamma level
    let maxGammaLevel = priceLevels[0];
    for (const level of priceLevels) {
      if (Math.abs(level.gamma) > Math.abs(maxGammaLevel.gamma)) {
        maxGammaLevel = level;
      }
    }
    
    // Calculate current gamma exposure
    const currentGamma = priceLevels.find(level => Math.abs(level.price - currentPrice) < step / 2)?.gamma || 0;
    
    // Determine if we're in a positive or negative gamma regime
    const gammaRegime = currentGamma >= 0 ? 'positive' : 'negative';
    
    // Generate summary
    let summary = `${symbol} is currently in a ${gammaRegime} gamma regime. `;
    
    if (flipLevels.length > 0) {
      summary += `Nearest gamma flip level: $${flipLevels[0].toFixed(2)}. `;
    }
    
    summary += `Maximum gamma exposure is at price level $${maxGammaLevel.price.toFixed(2)}. `;
    
    if (gammaRegime === 'positive') {
      summary += 'In a positive gamma regime, market makers are likely to dampen volatility by selling into strength and buying into weakness.';
    } else {
      summary += 'In a negative gamma regime, market makers may amplify volatility by selling into weakness and buying into strength.';
    }
    
    // Return gamma analysis results
    return {
      currentPrice,
      currentGamma,
      gammaRegime,
      flipLevels,
      maxGammaLevel: {
        price: maxGammaLevel.price,
        gamma: maxGammaLevel.gamma
      },
      priceLevels,
      summary,
      disclaimer: 'This is a simplified gamma analysis and should not be used for actual trading decisions.',
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in gamma analysis:', error);
    return {
      error: 'Gamma analysis failed',
      summary: 'Unable to calculate gamma exposure levels',
      disclaimer: 'Gamma analysis requires specialized options data that may not be available.',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processTradingRecommendations(symbol: string): Promise<any> {
  console.log(`Starting trading recommendations for ${symbol}`);
  
  try {
    // Fetch technical data for recommendations
    const technicalData = await processTechnicalAnalysis(symbol);
    
    if (technicalData.error) {
      throw new Error('Technical analysis failed');
    }
    
    // Generate trading strategies based on technical indicators
    const strategies = [];
    
    // Trend following strategy
    if (technicalData.trend === 'bullish') {
      strategies.push({
        name: 'Trend Following',
        type: 'long',
        description: 'Enter long positions with the prevailing uptrend',
        confidence: 0.7,
        timeframe: 'medium-term',
        entry: {
          price: technicalData.currentPrice * 0.98, // Slight pullback
          strategy: 'Buy on pullbacks to support levels'
        },
        stopLoss: {
          price: Math.min(technicalData.indicators.sma20 * 0.95, technicalData.currentPrice * 0.93),
          reason: 'Below short-term moving average'
        },
        target: {
          price: technicalData.currentPrice * 1.1,
          reason: 'Continuation of uptrend'
        }
      });
    } else if (technicalData.trend === 'bearish') {
      strategies.push({
        name: 'Trend Following',
        type: 'short',
        description: 'Enter short positions with the prevailing downtrend',
        confidence: 0.7,
        timeframe: 'medium-term',
        entry: {
          price: technicalData.currentPrice * 1.02, // Slight bounce
          strategy: 'Short on bounces to resistance levels'
        },
        stopLoss: {
          price: Math.max(technicalData.indicators.sma20 * 1.05, technicalData.currentPrice * 1.07),
          reason: 'Above short-term moving average'
        },
        target: {
          price: technicalData.currentPrice * 0.9,
          reason: 'Continuation of downtrend'
        }
      });
    }
    
    // Mean reversion strategy
    if (technicalData.indicators.rsi > 70) {
      strategies.push({
        name: 'Mean Reversion',
        type: 'short',
        description: 'Short overbought conditions expecting a reversion to the mean',
        confidence: 0.6,
        timeframe: 'short-term',
        entry: {
          price: technicalData.currentPrice,
          strategy: 'Enter short position at current levels'
        },
        stopLoss: {
          price: technicalData.currentPrice * 1.05,
          reason: 'Above recent high'
        },
        target: {
          price: technicalData.indicators.sma20,
          reason: 'Reversion to 20-day moving average'
        }
      });
    } else if (technicalData.indicators.rsi < 30) {
      strategies.push({
        name: 'Mean Reversion',
        type: 'long',
        description: 'Buy oversold conditions expecting a reversion to the mean',
        confidence: 0.6,
        timeframe: 'short-term',
        entry: {
          price: technicalData.currentPrice,
          strategy: 'Enter long position at current levels'
        },
        stopLoss: {
          price: technicalData.currentPrice * 0.95,
          reason: 'Below recent low'
        },
        target: {
          price: technicalData.indicators.sma20,
          reason: 'Reversion to 20-day moving average'
        }
      });
    }
    
    // Breakout strategy
    const recentHigh = Math.max(...technicalData.indicators.prices?.slice(-20) || [technicalData.currentPrice]);
    const recentLow = Math.min(...technicalData.indicators.prices?.slice(-20) || [technicalData.currentPrice]);
    
    if (technicalData.currentPrice > recentHigh * 0.98) {
      strategies.push({
        name: 'Breakout',
        type: 'long',
        description: 'Buy breakout above recent resistance',
        confidence: 0.5,
        timeframe: 'short-term',
        entry: {
          price: recentHigh,
          strategy: 'Buy on break above ' + recentHigh.toFixed(2)
        },
        stopLoss: {
          price: recentHigh * 0.97,
          reason: 'Below breakout level'
        },
        target: {
          price: recentHigh * 1.1,
          reason: 'Measured move based on breakout'
        }
      });
    } else if (technicalData.currentPrice < recentLow * 1.02) {
      strategies.push({
        name: 'Breakdown',
        type: 'short',
        description: 'Short breakdown below recent support',
        confidence: 0.5,
        timeframe: 'short-term',
        entry: {
          price: recentLow,
          strategy: 'Short on break below ' + recentLow.toFixed(2)
        },
        stopLoss: {
          price: recentLow * 1.03,
          reason: 'Above breakdown level'
        },
        target: {
          price: recentLow * 0.9,
          reason: 'Measured move based on breakdown'
        }
      });
    }
    
    // Generate overall recommendation
    let recommendation = 'neutral';
    let confidence = 0.5;
    
    const bullishStrategies = strategies.filter(s => s.type === 'long');
    const bearishStrategies = strategies.filter(s => s.type === 'short');
    
    if (bullishStrategies.length > bearishStrategies.length) {
      recommendation = 'bullish';
      confidence = bullishStrategies.reduce((sum, s) => sum + s.confidence, 0) / bullishStrategies.length;
    } else if (bearishStrategies.length > bullishStrategies.length) {
      recommendation = 'bearish';
      confidence = bearishStrategies.reduce((sum, s) => sum + s.confidence, 0) / bearishStrategies.length;
    }
    
    // Generate risk assessment
    const riskLevel = technicalData.indicators.rsi > 70 || technicalData.indicators.rsi < 30 ? 'high' : 'moderate';
    
    // Generate summary
    let summary = `Based on technical analysis, the overall recommendation for ${symbol} is ${recommendation.toUpperCase()} with ${(confidence * 100).toFixed(0)}% confidence. `;
    
    if (strategies.length > 0) {
      summary += `${strategies.length} potential trading strategies identified. `;
      
      const topStrategy = strategies.sort((a, b) => b.confidence - a.confidence)[0];
      summary += `Top strategy: ${topStrategy.name} (${topStrategy.type.toUpperCase()}) with ${(topStrategy.confidence * 100).toFixed(0)}% confidence. `;
    } else {
      summary += 'No clear trading strategies identified at current levels. ';
    }
    
    summary += `Current risk assessment: ${riskLevel.toUpperCase()}.`;
    
    // Return trading recommendations
    return {
      recommendation,
      confidence,
      riskLevel,
      strategies,
      summary,
      technicalData: {
        trend: technicalData.trend,
        currentPrice: technicalData.currentPrice,
        rsi: technicalData.indicators.rsi,
        macd: technicalData.indicators.macd
      },
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in trading recommendations:', error);
    return {
      error: 'Trading recommendations failed',
      summary: 'Unable to generate trading strategies',
      lastUpdated: new Date().toISOString()
    };
  }
}

async function processComprehensiveAnalysis(symbol: string): Promise<any> {
  console.log(`Starting comprehensive analysis for ${symbol}`);
  
  try {
    // Run all analyses in parallel
    const [
      technical,
      sentiment,
      options,
      volume,
      prediction,
      gamma,
      catalyst,
      trading
    ] = await Promise.all([
      processTechnicalAnalysis(symbol).catch(error => ({ error: 'Technical analysis failed', summary: error.message })),
      processSentimentAnalysis(symbol).catch(error => ({ error: 'Sentiment analysis failed', summary: error.message })),
      processOptionsAnalysis(symbol).catch(error => ({ error: 'Options analysis failed', summary: error.message })),
      processVolumeAnalysis(symbol).catch(error => ({ error: 'Volume analysis failed', summary: error.message })),
      processPredictionAnalysis(symbol).catch(error => ({ error: 'Prediction analysis failed', summary: error.message })),
      processGammaAnalysis(symbol).catch(error => ({ error: 'Gamma analysis failed', summary: error.message })),
      processCatalystAnalysis(symbol).catch(error => ({ error: 'Catalyst analysis failed', summary: error.message })),
      processTradingRecommendations(symbol).catch(error => ({ error: 'Trading recommendations failed', summary: error.message }))
    ]);
    
    // Return comprehensive results
    return {
      symbol,
      technical,
      sentiment,
      options,
      volume,
      prediction,
      gamma,
      catalyst,
      trading,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in comprehensive analysis:', error);
    return {
      error: 'Comprehensive analysis failed',
      summary: 'One or more analysis components failed',
      timestamp: new Date().toISOString()
    };
  }
}

// Helper functions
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
    const url = new URL(req.url);
    const symbol = url.searchParams.get('symbol');
    const analysisType = url.searchParams.get('type') || 'comprehensive';
    const forceRefresh = url.searchParams.get('refresh') === 'true';
    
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
      case 'sentiment':
        result = await processSentimentAnalysis(symbol);
        break;
      case 'options':
        result = await processOptionsAnalysis(symbol);
        break;
      case 'volume':
        result = await processVolumeAnalysis(symbol);
        break;
      case 'prediction':
        result = await processPredictionAnalysis(symbol);
        break;
      case 'gamma':
        result = await processGammaAnalysis(symbol);
        break;
      case 'catalyst':
        result = await processCatalystAnalysis(symbol);
        break;
      case 'trading':
        result = await processTradingRecommendations(symbol);
        break;
      case 'comprehensive':
      default:
        result = await processComprehensiveAnalysis(symbol);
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
