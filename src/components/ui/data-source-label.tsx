
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, XCircle, Clock } from 'lucide-react';

interface DataSourceLabelProps {
  source: string;
  status: 'live' | 'delayed' | 'unavailable' | 'insufficient_data';
  timestamp?: string;
  className?: string;
}

export const DataSourceLabel: React.FC<DataSourceLabelProps> = ({ 
  source, 
  status, 
  timestamp, 
  className 
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'live':
        return <CheckCircle className="h-3 w-3" />;
      case 'delayed':
        return <Clock className="h-3 w-3" />;
      case 'unavailable':
      case 'insufficient_data':
        return <XCircle className="h-3 w-3" />;
      default:
        return <AlertCircle className="h-3 w-3" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'live':
        return 'border-green-400 text-green-400';
      case 'delayed':
        return 'border-yellow-400 text-yellow-400';
      case 'unavailable':
      case 'insufficient_data':
        return 'border-red-400 text-red-400';
      default:
        return 'border-gray-400 text-gray-400';
    }
  };

  const formatTimestamp = (ts: string) => {
    try {
      return new Date(ts).toLocaleTimeString();
    } catch {
      return '';
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Badge variant="outline" className={`${getStatusColor()} text-xs flex items-center space-x-1`}>
        {getStatusIcon()}
        <span>{source}</span>
      </Badge>
      {timestamp && status === 'live' && (
        <span className="text-xs text-slate-400">
          {formatTimestamp(timestamp)}
        </span>
      )}
      {status === 'unavailable' && (
        <span className="text-xs text-red-400">No Data</span>
      )}
      {status === 'insufficient_data' && (
        <span className="text-xs text-yellow-400">Limited Data</span>
      )}
    </div>
  );
};
