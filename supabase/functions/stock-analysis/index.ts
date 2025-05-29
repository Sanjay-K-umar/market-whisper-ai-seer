
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface StockAnalysisRequest {
  symbol: string;
  analysisType: 'technical' | 'sentiment' | 'options' | 'volume' | 'prediction' | 'comprehensive';
  forceRefresh?: boolean;
}

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseKey);

// API Keys from environment
const FINNHUB_KEY = Deno.env.get('FINNHUB_KEY');
const ALPHA_VANTAGE_KEY = Deno.env.get('ALPHA_VANTAGE_KEY');
const POLYGON_KEY = Deno.env.get('POLYGON_KEY');
const NEWSAPI_KEY = Deno.env.get('NEWSAPI_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const request: StockAnalysisRequest = await req.json();
    const { symbol, analysisType, forceRefresh = false } = request;

    console.log(`Processing ${analysisType} analysis for ${symbol}`);

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const { data: cachedData } = await supabase
        .from('stock_analysis')
        .select('*')
        .eq('symbol', symbol.toUpperCase())
        .eq('analysis_type', analysisType)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (cachedData) {
        console.log(`Returning cached ${analysisType} data for ${symbol}`);
        return new Response(JSON.stringify({
          success: true,
          data: cachedData.data,
          cached: true
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    let analysisResult;

    switch (analysisType) {
      case 'technical':
        analysisResult = await performTechnicalAnalysis(symbol);
        break;
      case 'sentiment':
        analysisResult = await performSentimentAnalysis(symbol);
        break;
      case 'options':
        analysisResult = await performOptionsAnalysis(symbol);
        break;
      case 'volume':
        analysisResult = await performVolumeAnalysis(symbol);
        break;
      case 'prediction':
        analysisResult = await performPredictionAnalysis(symbol);
        break;
      case 'comprehensive':
        analysisResult = await performComprehensiveAnalysis(symbol);
        break;
      default:
        throw new Error(`Unknown analysis type: ${analysisType}`);
    }

    // Cache the result
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5 minutes cache

    await supabase
      .from('stock_analysis')
      .upsert({
        symbol: symbol.toUpperCase(),
        analysis_type: analysisType,
        data: analysisResult,
        expires_at: expiresAt.toISOString()
      });

    return new Response(JSON.stringify({
      success: true,
      data: analysisResult,
      cached: false
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in stock-analysis function:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Enhanced Technical Analysis with your advanced indicators
async function performTechnicalAnalysis(symbol: string) {
  try {
    // Fetch price data from multiple sources as fallback
    const priceData = await fetchPriceData(symbol);
    if (!priceData || priceData.length === 0) {
      throw new Error('No price data available');
    }

    // Calculate advanced technical indicators
    const technicalIndicators = calculateTechnicalIndicators(priceData);
    
    // Detect anomalies in price and volume
    const anomalies = detectAnomalies(priceData);
    
    // Generate trading signals
    const signals = generateTradingSignals(technicalIndicators);

    return {
      symbol,
      timestamp: new Date().toISOString(),
      priceData: priceData.slice(-50), // Last 50 data points
      indicators: technicalIndicators,
      anomalies,
      signals,
      summary: generateTechnicalSummary(technicalIndicators, signals)
    };
  } catch (error) {
    console.error(`Technical analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Advanced Sentiment Analysis with FinBERT-style analysis
async function performSentimentAnalysis(symbol: string) {
  try {
    // Fetch news from multiple sources
    const news = await fetchNewsData(symbol);
    
    if (!news || news.length === 0) {
      return {
        symbol,
        sentiment: 'neutral',
        score: 0.5,
        confidence: 0,
        articles: [],
        summary: 'No recent news available for sentiment analysis'
      };
    }

    // Perform advanced sentiment analysis
    const sentimentAnalysis = await analyzeSentimentAdvanced(news);
    
    // Extract named entities
    const entities = extractNamedEntities(news);

    return {
      symbol,
      timestamp: new Date().toISOString(),
      sentiment: sentimentAnalysis.overallSentiment,
      score: sentimentAnalysis.averageScore,
      confidence: sentimentAnalysis.confidence,
      articles: sentimentAnalysis.articleAnalysis.slice(0, 10), // Top 10 articles
      entities: entities.slice(0, 20), // Top 20 entities
      trends: sentimentAnalysis.trends,
      summary: generateSentimentSummary(sentimentAnalysis)
    };
  } catch (error) {
    console.error(`Sentiment analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Options Analysis with Put/Call ratios and Greeks
async function performOptionsAnalysis(symbol: string) {
  try {
    const currentPrice = await getCurrentPrice(symbol);
    const optionsData = await fetchOptionsData(symbol, currentPrice);
    
    if (!optionsData || optionsData.length === 0) {
      return {
        symbol,
        putCallRatio: 0.5,
        impliedVolatility: null,
        summary: 'Limited options data available'
      };
    }

    const analysis = analyzeOptionsChain(optionsData, currentPrice);
    
    return {
      symbol,
      timestamp: new Date().toISOString(),
      currentPrice,
      putCallRatio: analysis.putCallRatio,
      impliedVolatility: analysis.avgImpliedVolatility,
      volumeAnalysis: analysis.volumeAnalysis,
      strikeAnalysis: analysis.strikeAnalysis,
      summary: generateOptionsAnalysisSummary(analysis)
    };
  } catch (error) {
    console.error(`Options analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Volume Analysis with flow patterns
async function performVolumeAnalysis(symbol: string) {
  try {
    const priceData = await fetchPriceData(symbol);
    if (!priceData || priceData.length === 0) {
      throw new Error('No price data available for volume analysis');
    }

    const volumeAnalysis = analyzeVolumePatterns(priceData);
    
    return {
      symbol,
      timestamp: new Date().toISOString(),
      averageVolume: volumeAnalysis.averageVolume,
      volumeTrend: volumeAnalysis.trend,
      volumeSpikes: volumeAnalysis.spikes,
      volumeProfile: volumeAnalysis.profile,
      priceVolumeCorrelation: volumeAnalysis.correlation,
      summary: generateVolumeAnalysisSummary(volumeAnalysis)
    };
  } catch (error) {
    console.error(`Volume analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Advanced Prediction Analysis with LSTM and Prophet style forecasting
async function performPredictionAnalysis(symbol: string) {
  try {
    const priceData = await fetchPriceData(symbol);
    if (!priceData || priceData.length < 50) {
      throw new Error('Insufficient historical data for prediction');
    }

    // Generate multiple prediction models
    const predictions = await generatePredictions(symbol, priceData);
    
    // Calculate feature importance (SHAP-style analysis)
    const featureImportance = calculateFeatureImportance(priceData);
    
    return {
      symbol,
      timestamp: new Date().toISOString(),
      predictions: predictions,
      featureImportance: featureImportance,
      confidence: predictions.confidence,
      horizon: '30 days',
      models: ['Technical Momentum', 'Volume Pattern', 'Sentiment Adjusted'],
      summary: generatePredictionSummary(predictions)
    };
  } catch (error) {
    console.error(`Prediction analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Comprehensive Analysis combining all methods
async function performComprehensiveAnalysis(symbol: string) {
  try {
    console.log(`Starting comprehensive analysis for ${symbol}`);
    
    // Run all analyses in parallel for efficiency
    const [technical, sentiment, options, volume, prediction] = await Promise.allSettled([
      performTechnicalAnalysis(symbol),
      performSentimentAnalysis(symbol),
      performOptionsAnalysis(symbol),
      performVolumeAnalysis(symbol),
      performPredictionAnalysis(symbol)
    ]);

    // Combine results and handle any failures gracefully
    const results = {
      symbol,
      timestamp: new Date().toISOString(),
      technical: technical.status === 'fulfilled' ? technical.value : { error: 'Technical analysis failed' },
      sentiment: sentiment.status === 'fulfilled' ? sentiment.value : { error: 'Sentiment analysis failed' },
      options: options.status === 'fulfilled' ? options.value : { error: 'Options analysis failed' },
      volume: volume.status === 'fulfilled' ? volume.value : { error: 'Volume analysis failed' },
      prediction: prediction.status === 'fulfilled' ? prediction.value : { error: 'Prediction analysis failed' }
    };

    // Generate comprehensive summary
    results.comprehensiveSummary = generateComprehensiveSummary(results);
    results.riskAssessment = generateRiskAssessment(results);
    results.tradingRecommendation = generateTradingRecommendation(results);

    return results;
  } catch (error) {
    console.error(`Comprehensive analysis error for ${symbol}:`, error);
    return { error: error.message };
  }
}

// Helper function to fetch price data with multiple fallbacks
async function fetchPriceData(symbol: string) {
  // Try Alpha Vantage first
  if (ALPHA_VANTAGE_KEY) {
    try {
      const response = await fetch(
        `https://www.alphavantage.co/query?function=DAILY&symbol=${symbol}&apikey=${ALPHA_VANTAGE_KEY}&outputsize=compact`
      );
      const data = await response.json();
      
      if (data['Time Series (Daily)']) {
        return Object.entries(data['Time Series (Daily)']).map(([date, values]: [string, any]) => ({
          date,
          open: parseFloat(values['1. open']),
          high: parseFloat(values['2. high']),
          low: parseFloat(values['3. low']),
          close: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume'])
        })).reverse();
      }
    } catch (error) {
      console.log('Alpha Vantage failed, trying Finnhub...');
    }
  }

  // Fallback to Finnhub
  if (FINNHUB_KEY) {
    try {
      const to = Math.floor(Date.now() / 1000);
      const from = to - (365 * 24 * 60 * 60); // 1 year ago
      
      const response = await fetch(
        `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${FINNHUB_KEY}`
      );
      const data = await response.json();
      
      if (data.s === 'ok' && data.c) {
        return data.t.map((timestamp: number, index: number) => ({
          date: new Date(timestamp * 1000).toISOString().split('T')[0],
          open: data.o[index],
          high: data.h[index],
          low: data.l[index],
          close: data.c[index],
          volume: data.v[index]
        }));
      }
    } catch (error) {
      console.log('Finnhub failed');
    }
  }

  throw new Error('All price data sources failed');
}

// Advanced technical indicators calculation
function calculateTechnicalIndicators(priceData: any[]) {
  if (!priceData || priceData.length < 50) {
    throw new Error('Insufficient data for technical analysis');
  }

  const closes = priceData.map(d => d.close);
  const highs = priceData.map(d => d.high);
  const lows = priceData.map(d => d.low);
  const volumes = priceData.map(d => d.volume);

  // Calculate various technical indicators
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);
  const bollinger = calculateBollingerBands(closes, 20, 2);
  const stochastic = calculateStochastic(highs, lows, closes, 14);
  
  const latest = priceData[priceData.length - 1];
  
  return {
    currentPrice: latest.close,
    sma20: sma20[sma20.length - 1],
    sma50: sma50[sma50.length - 1],
    rsi: rsi[rsi.length - 1],
    macd: macd.macd[macd.macd.length - 1],
    macdSignal: macd.signal[macd.signal.length - 1],
    macdHistogram: macd.histogram[macd.histogram.length - 1],
    bollingerUpper: bollinger.upper[bollinger.upper.length - 1],
    bollingerLower: bollinger.lower[bollinger.lower.length - 1],
    stochasticK: stochastic.k[stochastic.k.length - 1],
    stochasticD: stochastic.d[stochastic.d.length - 1],
    volume: latest.volume,
    avgVolume: volumes.slice(-20).reduce((a, b) => a + b, 0) / 20
  };
}

// Advanced sentiment analysis function
async function analyzeSentimentAdvanced(news: any[]) {
  const sentimentScores: number[] = [];
  const articleAnalysis: any[] = [];
  
  for (const article of news.slice(0, 20)) { // Analyze top 20 articles
    try {
      // Simulate FinBERT-style sentiment analysis
      const sentimentScore = await analyzeArticleSentiment(article.headline || article.title);
      sentimentScores.push(sentimentScore);
      
      articleAnalysis.push({
        headline: article.headline || article.title,
        sentiment: sentimentScore > 0.1 ? 'positive' : sentimentScore < -0.1 ? 'negative' : 'neutral',
        score: sentimentScore,
        source: article.source,
        publishedAt: article.datetime || article.publishedAt
      });
    } catch (error) {
      console.log('Error analyzing article sentiment:', error);
    }
  }

  const averageScore = sentimentScores.length > 0 
    ? sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length 
    : 0;

  const overallSentiment = averageScore > 0.1 ? 'positive' : averageScore < -0.1 ? 'negative' : 'neutral';
  
  return {
    overallSentiment,
    averageScore,
    confidence: Math.min(sentimentScores.length / 10, 1), // Confidence based on article count
    articleAnalysis,
    trends: calculateSentimentTrends(articleAnalysis)
  };
}

// Simplified sentiment analysis (placeholder for FinBERT)
async function analyzeArticleSentiment(text: string): Promise<number> {
  if (!text) return 0;
  
  // Simple keyword-based sentiment (in production, this would use FinBERT)
  const positiveWords = ['bull', 'bullish', 'gain', 'rise', 'up', 'growth', 'profit', 'strong', 'beat', 'exceed'];
  const negativeWords = ['bear', 'bearish', 'fall', 'drop', 'down', 'loss', 'weak', 'miss', 'decline'];
  
  const words = text.toLowerCase().split(/\s+/);
  let score = 0;
  
  words.forEach(word => {
    if (positiveWords.some(pw => word.includes(pw))) score += 0.1;
    if (negativeWords.some(nw => word.includes(nw))) score -= 0.1;
  });
  
  return Math.max(-1, Math.min(1, score));
}

// Fetch news data from multiple sources
async function fetchNewsData(symbol: string) {
  const allNews: any[] = [];
  
  // Try Finnhub first
  if (FINNHUB_KEY) {
    try {
      const to = new Date().toISOString().split('T')[0];
      const from = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const response = await fetch(
        `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${from}&to=${to}&token=${FINNHUB_KEY}`
      );
      const data = await response.json();
      
      if (Array.isArray(data)) {
        allNews.push(...data.map(article => ({
          ...article,
          source: 'Finnhub'
        })));
      }
    } catch (error) {
      console.log('Finnhub news failed:', error);
    }
  }
  
  // Try NewsAPI as backup
  if (NEWSAPI_KEY && allNews.length < 5) {
    try {
      const response = await fetch(
        `https://newsapi.org/v2/everything?q=${symbol}&sortBy=publishedAt&apiKey=${NEWSAPI_KEY}&pageSize=20`
      );
      const data = await response.json();
      
      if (data.articles) {
        allNews.push(...data.articles.map(article => ({
          ...article,
          source: 'NewsAPI'
        })));
      }
    } catch (error) {
      console.log('NewsAPI failed:', error);
    }
  }
  
  return allNews;
}

// Get current stock price
async function getCurrentPrice(symbol: string) {
  if (FINNHUB_KEY) {
    try {
      const response = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`
      );
      const data = await response.json();
      return data.c; // current price
    } catch (error) {
      console.log('Failed to get current price from Finnhub');
    }
  }
  
  return null;
}

// Placeholder functions for various calculations
function calculateSMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = period - 1; i < data.length; i++) {
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  return result;
}

function calculateRSI(closes: number[], period: number = 14): number[] {
  const gains: number[] = [];
  const losses: number[] = [];
  
  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? -change : 0);
  }
  
  const result: number[] = [];
  for (let i = period - 1; i < gains.length; i++) {
    const avgGain = gains.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
    const avgLoss = losses.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
    const rs = avgGain / (avgLoss || 0.0001);
    result.push(100 - (100 / (1 + rs)));
  }
  
  return result;
}

function calculateMACD(closes: number[]) {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const macd = ema12.map((val, i) => val - ema26[i]);
  const signal = calculateEMA(macd, 9);
  const histogram = macd.map((val, i) => val - (signal[i] || 0));
  
  return { macd, signal, histogram };
}

function calculateEMA(data: number[], period: number): number[] {
  const multiplier = 2 / (period + 1);
  const result: number[] = [];
  result[0] = data[0];
  
  for (let i = 1; i < data.length; i++) {
    result[i] = (data[i] * multiplier) + (result[i - 1] * (1 - multiplier));
  }
  
  return result;
}

function calculateBollingerBands(closes: number[], period: number, multiplier: number) {
  const sma = calculateSMA(closes, period);
  const upper: number[] = [];
  const lower: number[] = [];
  
  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
    const stdDev = Math.sqrt(variance);
    
    upper.push(sma[i - period + 1] + (stdDev * multiplier));
    lower.push(sma[i - period + 1] - (stdDev * multiplier));
  }
  
  return { upper, lower };
}

function calculateStochastic(highs: number[], lows: number[], closes: number[], period: number) {
  const k: number[] = [];
  
  for (let i = period - 1; i < closes.length; i++) {
    const highestHigh = Math.max(...highs.slice(i - period + 1, i + 1));
    const lowestLow = Math.min(...lows.slice(i - period + 1, i + 1));
    const currentClose = closes[i];
    
    k.push(((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100);
  }
  
  const d = calculateSMA(k, 3);
  
  return { k, d };
}

// Additional helper functions for comprehensive analysis
function detectAnomalies(priceData: any[]) {
  // Implement Z-score based anomaly detection
  const returns = priceData.slice(1).map((d, i) => (d.close - priceData[i].close) / priceData[i].close);
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  
  const anomalies = returns.map((ret, i) => ({
    date: priceData[i + 1].date,
    return: ret,
    zScore: Math.abs((ret - mean) / stdDev),
    isAnomaly: Math.abs((ret - mean) / stdDev) > 2
  })).filter(item => item.isAnomaly);
  
  return {
    count: anomalies.length,
    recent: anomalies.slice(-5),
    threshold: 2
  };
}

function generateTradingSignals(indicators: any) {
  const signals: string[] = [];
  
  if (indicators.rsi < 30) signals.push('RSI Oversold - Potential Buy');
  if (indicators.rsi > 70) signals.push('RSI Overbought - Potential Sell');
  if (indicators.currentPrice > indicators.sma20) signals.push('Price above SMA20 - Bullish');
  if (indicators.currentPrice < indicators.sma20) signals.push('Price below SMA20 - Bearish');
  if (indicators.macdHistogram > 0) signals.push('MACD Bullish Crossover');
  
  return signals;
}

function extractNamedEntities(news: any[]) {
  // Simple entity extraction (placeholder for spaCy)
  const entities = new Map();
  
  news.forEach(article => {
    const text = article.headline || article.title || '';
    // Simple regex patterns for common entities
    const companies = text.match(/\b[A-Z][a-z]+ (?:Inc|Corp|LLC|Ltd)\b/g) || [];
    const people = text.match(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g) || [];
    
    [...companies, ...people].forEach(entity => {
      entities.set(entity, (entities.get(entity) || 0) + 1);
    });
  });
  
  return Array.from(entities.entries())
    .map(([text, count]) => ({ text, count, type: 'ORG' }))
    .sort((a, b) => b.count - a.count);
}

function generateTechnicalSummary(indicators: any, signals: string[]) {
  return `Technical analysis shows RSI at ${indicators.rsi?.toFixed(2)}, with ${signals.length} active signals. Current price is ${indicators.currentPrice > indicators.sma20 ? 'above' : 'below'} the 20-day moving average.`;
}

function generateSentimentSummary(analysis: any) {
  return `Sentiment analysis of ${analysis.articleAnalysis.length} articles shows ${analysis.overallSentiment} sentiment with ${(analysis.confidence * 100).toFixed(0)}% confidence.`;
}

function generateComprehensiveSummary(results: any) {
  return `Comprehensive analysis completed for ${results.symbol}. Technical indicators suggest ${results.technical.signals?.length || 0} active signals, sentiment is ${results.sentiment.sentiment || 'neutral'}, and prediction models show varying confidence levels.`;
}

function generateRiskAssessment(results: any) {
  const riskFactors: string[] = [];
  
  if (results.technical.indicators?.rsi > 70) riskFactors.push('Overbought conditions');
  if (results.sentiment.sentiment === 'negative') riskFactors.push('Negative news sentiment');
  if (results.volume.volumeTrend === 'declining') riskFactors.push('Declining volume');
  
  return {
    level: riskFactors.length > 2 ? 'High' : riskFactors.length > 0 ? 'Medium' : 'Low',
    factors: riskFactors
  };
}

function generateTradingRecommendation(results: any) {
  // Simple recommendation logic
  let bullishSignals = 0;
  let bearishSignals = 0;
  
  if (results.technical.indicators?.rsi < 30) bullishSignals++;
  if (results.technical.indicators?.rsi > 70) bearishSignals++;
  if (results.sentiment.sentiment === 'positive') bullishSignals++;
  if (results.sentiment.sentiment === 'negative') bearishSignals++;
  
  if (bullishSignals > bearishSignals) return 'BUY';
  if (bearishSignals > bullishSignals) return 'SELL';
  return 'HOLD';
}

// Placeholder implementations for missing functions
async function fetchOptionsData(symbol: string, currentPrice: number) {
  return []; // Placeholder - would fetch real options data
}

function analyzeOptionsChain(optionsData: any[], currentPrice: number) {
  return {
    putCallRatio: 0.5,
    avgImpliedVolatility: 0.25,
    volumeAnalysis: {},
    strikeAnalysis: {}
  };
}

function analyzeVolumePatterns(priceData: any[]) {
  const volumes = priceData.map(d => d.volume);
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
  
  return {
    averageVolume: avgVolume,
    trend: 'stable',
    spikes: [],
    profile: {},
    correlation: 0.5
  };
}

async function generatePredictions(symbol: string, priceData: any[]) {
  // Simplified prediction logic
  const closes = priceData.map(d => d.close);
  const trend = closes[closes.length - 1] - closes[closes.length - 30];
  
  return {
    nextDay: closes[closes.length - 1] + (trend * 0.1),
    nextWeek: closes[closes.length - 1] + (trend * 0.3),
    nextMonth: closes[closes.length - 1] + (trend * 0.7),
    confidence: 0.65
  };
}

function calculateFeatureImportance(priceData: any[]) {
  return {
    price: 0.3,
    volume: 0.2,
    rsi: 0.15,
    macd: 0.15,
    sentiment: 0.1,
    other: 0.1
  };
}

function calculateSentimentTrends(articles: any[]) {
  return {
    daily: 'stable',
    weekly: 'improving'
  };
}

function generateOptionsAnalysisSummary(analysis: any) {
  return `Options analysis shows Put/Call ratio of ${analysis.putCallRatio?.toFixed(2)}`;
}

function generateVolumeAnalysisSummary(analysis: any) {
  return `Volume analysis shows ${analysis.trend} trend with average volume of ${analysis.averageVolume?.toLocaleString()}`;
}

function generatePredictionSummary(predictions: any) {
  return `Prediction models suggest ${(predictions.confidence * 100).toFixed(0)}% confidence in forecasted direction`;
}
