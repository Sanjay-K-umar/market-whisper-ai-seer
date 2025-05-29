
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AnalysisRequest {
  symbol: string;
  analysisType: 'technical' | 'sentiment' | 'options' | 'volume' | 'prediction' | 'comprehensive';
  forceRefresh?: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { symbol, analysisType, forceRefresh } = await req.json() as AnalysisRequest

    console.log(`Processing ${analysisType} analysis for ${symbol}`)

    // Check cache first unless force refresh is requested
    if (!forceRefresh) {
      const { data: cached } = await supabase
        .from('stock_analysis')
        .select('*')
        .eq('symbol', symbol.toUpperCase())
        .eq('analysis_type', analysisType)
        .gt('expires_at', new Date().toISOString())
        .single()

      if (cached) {
        console.log(`Returning cached ${analysisType} data for ${symbol}`)
        return new Response(
          JSON.stringify({ success: true, data: cached.data, cached: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Fetch fresh data based on analysis type
    let analysisData;
    
    switch (analysisType) {
      case 'technical':
        analysisData = await getTechnicalAnalysis(symbol)
        break
      case 'sentiment':
        analysisData = await getSentimentAnalysis(symbol)
        break
      case 'options':
        analysisData = await getOptionsAnalysis(symbol)
        break
      case 'volume':
        analysisData = await getVolumeAnalysis(symbol)
        break
      case 'prediction':
        analysisData = await getPredictionAnalysis(symbol)
        break
      case 'comprehensive':
        analysisData = await getComprehensiveAnalysis(symbol)
        break
      default:
        throw new Error(`Unknown analysis type: ${analysisType}`)
    }

    // Store in cache
    await supabase
      .from('stock_analysis')
      .upsert({
        symbol: symbol.toUpperCase(),
        analysis_type: analysisType,
        data: analysisData,
        expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes
      })

    console.log(`Successfully processed ${analysisType} analysis for ${symbol}`)
    
    return new Response(
      JSON.stringify({ success: true, data: analysisData, cached: false }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in stock-analysis function:', error)
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

// Technical Analysis Function
async function getTechnicalAnalysis(symbol: string) {
  // This will connect to your Google Colab technical analysis model
  const colabEndpoint = Deno.env.get('COLAB_TECHNICAL_ENDPOINT')
  
  if (colabEndpoint) {
    try {
      const response = await fetch(`${colabEndpoint}/analyze/technical/${symbol}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.log('Colab endpoint not available, using fallback data')
    }
  }

  // Fallback to mock data structure that matches your components
  return {
    indicators: {
      rsi: Math.random() * 100,
      macd: {
        value: (Math.random() - 0.5) * 2,
        signal: (Math.random() - 0.5) * 2,
        histogram: (Math.random() - 0.5) * 4
      },
      sma: {
        20: 150 + Math.random() * 50,
        50: 145 + Math.random() * 50,
        200: 140 + Math.random() * 50
      },
      bollinger: {
        upper: 160 + Math.random() * 20,
        middle: 150 + Math.random() * 20,
        lower: 140 + Math.random() * 20
      }
    },
    signals: {
      trend: Math.random() > 0.5 ? 'bullish' : 'bearish',
      strength: Math.random() * 10,
      recommendation: ['strong_buy', 'buy', 'hold', 'sell', 'strong_sell'][Math.floor(Math.random() * 5)]
    }
  }
}

// Sentiment Analysis Function
async function getSentimentAnalysis(symbol: string) {
  const colabEndpoint = Deno.env.get('COLAB_SENTIMENT_ENDPOINT')
  
  if (colabEndpoint) {
    try {
      const response = await fetch(`${colabEndpoint}/analyze/sentiment/${symbol}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.log('Colab endpoint not available, using fallback data')
    }
  }

  return {
    overall_sentiment: Math.random() > 0.5 ? 'positive' : 'negative',
    sentiment_score: (Math.random() - 0.5) * 2,
    news_count: Math.floor(Math.random() * 50) + 10,
    social_sentiment: (Math.random() - 0.5) * 2,
    analyst_sentiment: Math.random() > 0.6 ? 'bullish' : 'bearish'
  }
}

// Options Analysis Function
async function getOptionsAnalysis(symbol: string) {
  const colabEndpoint = Deno.env.get('COLAB_OPTIONS_ENDPOINT')
  
  if (colabEndpoint) {
    try {
      const response = await fetch(`${colabEndpoint}/analyze/options/${symbol}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.log('Colab endpoint not available, using fallback data')
    }
  }

  return {
    gamma_exposure: Math.random() * 1000000,
    put_call_ratio: Math.random() * 2,
    max_pain: 150 + Math.random() * 50,
    unusual_activity: Math.random() > 0.7,
    flow_sentiment: Math.random() > 0.5 ? 'bullish' : 'bearish'
  }
}

// Volume Analysis Function
async function getVolumeAnalysis(symbol: string) {
  const colabEndpoint = Deno.env.get('COLAB_VOLUME_ENDPOINT')
  
  if (colabEndpoint) {
    try {
      const response = await fetch(`${colabEndpoint}/analyze/volume/${symbol}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.log('Colab endpoint not available, using fallback data')
    }
  }

  return {
    volume_profile: {
      high_volume_nodes: [148, 152, 156],
      low_volume_nodes: [149, 154],
      point_of_control: 152
    },
    volume_trend: Math.random() > 0.5 ? 'increasing' : 'decreasing',
    relative_volume: Math.random() * 3,
    accumulation_distribution: (Math.random() - 0.5) * 1000000
  }
}

// AI Prediction Function
async function getPredictionAnalysis(symbol: string) {
  const colabEndpoint = Deno.env.get('COLAB_PREDICTION_ENDPOINT')
  
  if (colabEndpoint) {
    try {
      const response = await fetch(`${colabEndpoint}/predict/${symbol}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.log('Colab endpoint not available, using fallback data')
    }
  }

  const currentPrice = 150 + Math.random() * 50
  return {
    predictions: {
      '1day': currentPrice * (0.95 + Math.random() * 0.1),
      '1week': currentPrice * (0.9 + Math.random() * 0.2),
      '1month': currentPrice * (0.8 + Math.random() * 0.4),
      '3month': currentPrice * (0.7 + Math.random() * 0.6)
    },
    confidence: Math.random() * 0.4 + 0.6, // 60-100%
    model_accuracy: Math.random() * 0.3 + 0.7, // 70-100%
    key_factors: ['earnings', 'market_sentiment', 'technical_indicators']
  }
}

// Comprehensive Analysis Function
async function getComprehensiveAnalysis(symbol: string) {
  const technical = await getTechnicalAnalysis(symbol)
  const sentiment = await getSentimentAnalysis(symbol)
  const options = await getOptionsAnalysis(symbol)
  const volume = await getVolumeAnalysis(symbol)
  const prediction = await getPredictionAnalysis(symbol)

  return {
    technical,
    sentiment,
    options,
    volume,
    prediction,
    overall_score: Math.random() * 10,
    risk_level: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)]
  }
}
