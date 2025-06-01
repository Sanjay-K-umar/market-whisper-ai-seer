
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, XCircle, Clock, Wifi, WifiOff, Database } from 'lucide-react';

interface DataSourceLabelProps {
  source: string;
  status: 'live' | 'delayed' | 'unavailable' | 'insufficient_data' | 'rate_limited';
  timestamp?: string;
  lastUpdated?: string;
  className?: string;
  dataPoints?: number;
}

export const DataSourceLabel: React.FC<DataSourceLabelProps> = ({ 
  source, 
  status, 
  timestamp,
  lastUpdated,
  dataPoints,
  className 
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'live':
        return <Wifi className="h-3 w-3" />;
      case 'delayed':
        return <Clock className="h-3 w-3" />;
      case 'rate_limited':
        return <AlertCircle className="h-3 w-3" />;
      case 'unavailable':
      case 'insufficient_data':
        return <WifiOff className="h-3 w-3" />;
      default:
        return <AlertCircle className="h-3 w-3" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'live':
        return 'border-green-400 text-green-400 bg-green-400/10';
      case 'delayed':
        return 'border-yellow-400 text-yellow-400 bg-yellow-400/10';
      case 'rate_limited':
        return 'border-orange-400 text-orange-400 bg-orange-400/10';
      case 'unavailable':
      case 'insufficient_data':
        return 'border-red-400 text-red-400 bg-red-400/10';
      default:
        return 'border-gray-400 text-gray-400 bg-gray-400/10';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'live':
        return 'Live';
      case 'delayed':
        return 'Delayed';
      case 'rate_limited':
        return 'Rate Limited';
      case 'unavailable':
        return 'No Data';
      case 'insufficient_data':
        return 'Limited Data';
      default:
        return 'Unknown';
    }
  };

  const formatTimestamp = (ts: string) => {
    try {
      const date = new Date(ts);
      const now = new Date();
      const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      
      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  const getSourceDisplayName = (sourceName: string) => {
    // Add safety check and default fallback
    if (!sourceName || typeof sourceName !== 'string') {
      return 'Yahoo Finance'; // Default fallback source
    }
    
    switch (sourceName.toLowerCase()) {
      case 'finnhub':
        return 'Finnhub';
      case 'alpha vantage':
        return 'Alpha Vantage';
      case 'newsapi':
        return 'NewsAPI';
      case 'polygon':
        return 'Polygon.io';
      case 'yahoo finance':
        return 'Yahoo Finance';
      case 'google finance':
        return 'Google Finance';
      case 'alpha vantage + calculated':
        return 'Alpha Vantage + Live Calc';
      case 'calculated live':
        return 'Live Calculation';
      case 'statistical trend analysis':
        return 'AI Trend Model';
      case 'multi-factor technical analysis':
        return 'Multi-Factor AI';
      case 'error':
        return 'Yahoo Finance (Fallback)';
      default:
        return sourceName || 'Yahoo Finance';
    }
  };

  // Ensure we have valid status
  const validStatus = status || 'live';
  const displaySource = getSourceDisplayName(source);

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Badge variant="outline" className={`${getStatusColor()} text-xs flex items-center space-x-1 px-2 py-1`}>
        {getStatusIcon()}
        <span className="font-medium">{displaySource}</span>
        <span className="opacity-75">•</span>
        <span>{getStatusText()}</span>
      </Badge>
      
      {dataPoints && validStatus === 'live' && (
        <span className="text-xs text-slate-400 flex items-center">
          <Database className="h-3 w-3 mr-1" />
          {dataPoints} points
        </span>
      )}
      
      {(timestamp || lastUpdated) && validStatus === 'live' && (
        <span className="text-xs text-slate-400">
          {formatTimestamp(timestamp || lastUpdated || '')}
        </span>
      )}
      
      {validStatus === 'rate_limited' && (
        <span className="text-xs text-orange-400">API Limit Reached</span>
      )}
      
      {validStatus === 'unavailable' && (
        <span className="text-xs text-red-400">Connection Failed</span>
      )}
      
      {validStatus === 'insufficient_data' && (
        <span className="text-xs text-yellow-400">Need More Data Points</span>
      )}
    </div>
  );
};
