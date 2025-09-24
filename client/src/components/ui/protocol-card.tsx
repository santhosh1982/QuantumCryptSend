import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { QuantumProtocol, quantumSimulator } from '@/lib/quantum';

interface ProtocolCardProps {
  protocol: QuantumProtocol;
  isActive?: boolean;
  isSelected?: boolean;
  onSelect?: (protocol: QuantumProtocol) => void;
  className?: string;
}

export function ProtocolCard({
  protocol,
  isActive = false,
  isSelected = false,
  onSelect,
  className
}: ProtocolCardProps) {
  const metrics = quantumSimulator.getProtocolMetrics(protocol);

  const getSecurityColor = (security: string) => {
    switch (security) {
      case 'Ultra High':
        return 'bg-purple-500/20 text-purple-400';
      case 'Enhanced':
        return 'bg-green-500/20 text-green-400';
      case 'High':
      default:
        return 'bg-blue-500/20 text-blue-400';
    }
  };

  const getSpeedColor = (speed: string) => {
    switch (speed) {
      case 'Fast':
        return 'bg-green-500/20 text-green-400';
      case 'Medium':
        return 'bg-yellow-500/20 text-yellow-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200 hover:bg-secondary/30',
        isSelected && 'border-primary bg-primary/10',
        isActive && 'border-green-400 bg-green-400/5',
        className
      )}
      onClick={() => onSelect?.(protocol)}
      data-testid={`protocol-card-${protocol.toLowerCase()}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <input
              type="radio"
              name="protocol"
              checked={isSelected}
              onChange={() => onSelect?.(protocol)}
              className="text-primary focus:ring-primary"
              data-testid={`radio-protocol-${protocol.toLowerCase()}`}
            />
            <label className="font-medium cursor-pointer" data-testid={`label-${protocol.toLowerCase()}`}>
              {protocol} Protocol
            </label>
          </div>
          {isActive && (
            <span className="text-sm text-green-400" data-testid="status-active">
              Active
            </span>
          )}
          {!isActive && (
            <span className="text-sm text-muted-foreground" data-testid="status-available">
              Available
            </span>
          )}
        </div>
        
        <p className="text-sm text-muted-foreground mb-3" data-testid={`description-${protocol.toLowerCase()}`}>
          {metrics.description}
        </p>
        
        <div className="flex items-center space-x-4">
          <Badge
            variant="secondary"
            className={getSecurityColor(metrics.security)}
            data-testid={`badge-security-${protocol.toLowerCase()}`}
          >
            Security: {metrics.security}
          </Badge>
          <Badge
            variant="secondary"
            className={getSpeedColor(metrics.speed)}
            data-testid={`badge-speed-${protocol.toLowerCase()}`}
          >
            Speed: {metrics.speed}
          </Badge>
        </div>

        {metrics.advantages && (
          <div className="mt-3">
            <div className="text-xs text-muted-foreground mb-1">Advantages:</div>
            <div className="flex flex-wrap gap-1">
              {metrics.advantages.slice(0, 2).map((advantage, index) => (
                <span
                  key={index}
                  className="text-xs bg-secondary/50 px-2 py-1 rounded"
                  data-testid={`advantage-${protocol.toLowerCase()}-${index}`}
                >
                  {advantage}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
