import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, ArrowRight, Activity } from 'lucide-react';
import { QuantumProtocol, quantumSimulator } from '@/lib/quantum';

interface QuantumVisualizationProps {
  protocol: QuantumProtocol;
  isActive?: boolean;
  onStart?: () => void;
  onViewLogs?: () => void;
}

export function QuantumVisualization({
  protocol,
  isActive = false,
  onStart,
  onViewLogs
}: QuantumVisualizationProps) {
  const [state, setState] = useState(quantumSimulator.getState());
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setState(quantumSimulator.updateQuantumState());
    }, 2000);

    return () => clearInterval(interval);
  }, [isActive]);

  const handleStart = () => {
    setIsAnimating(true);
    onStart?.();
    setTimeout(() => setIsAnimating(false), 3000);
  };

  return (
    <Card className="border-border" data-testid="quantum-visualization">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold flex items-center space-x-2">
            <Activity className="w-5 h-5 text-accent" />
            <span data-testid="title-quantum-key-distribution">Quantum Key Distribution</span>
          </h3>
          <Badge 
            variant={isActive ? "default" : "secondary"}
            className={isActive ? "bg-green-500/20 text-green-400" : ""}
            data-testid="badge-protocol-status"
          >
            {protocol} {isActive ? "Active" : "Ready"}
          </Badge>
        </div>

        {/* Visual representation of quantum key exchange */}
        <div className="crypto-pattern rounded-lg p-6 mb-4 border border-border/50 bg-secondary/20">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center">
              <div 
                className={`w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-2 ${
                  isAnimating ? 'animate-pulse' : ''
                }`}
                data-testid="alice-node"
              >
                <User className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm" data-testid="alice-label">Alice</p>
            </div>
            
            <div className="flex-1 mx-4">
              <div className="relative">
                <div className="border-t-2 border-dashed border-primary w-full">
                  <ArrowRight 
                    className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-accent w-4 h-4 ${
                      isAnimating ? 'animate-bounce' : ''
                    }`}
                    data-testid="photon-arrow"
                  />
                </div>
                <div 
                  className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-accent w-3 h-3 rounded-full ${
                    isActive ? 'animate-pulse' : ''
                  }`}
                  data-testid="entangled-photon"
                />
                <div className="text-center mt-2">
                  <span className="text-xs text-muted-foreground" data-testid="photon-label">
                    Entangled Photons
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div 
                className={`w-12 h-12 bg-accent rounded-full flex items-center justify-center mx-auto mb-2 ${
                  isAnimating ? 'animate-pulse' : ''
                }`}
                data-testid="bob-node"
              >
                <User className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm" data-testid="bob-label">Bob</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm" data-testid="label-key-generation-rate">Key Generation Rate</span>
              <span className="text-sm font-mono" data-testid="value-key-generation-rate">
                {(state.keyGenerationRate / 1000).toFixed(1)} Mb/s
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm" data-testid="label-error-rate">Error Rate (QBER)</span>
              <span 
                className={`text-sm font-mono ${state.errorRate < 0.005 ? 'text-green-400' : 'text-yellow-400'}`}
                data-testid="value-error-rate"
              >
                {(state.errorRate * 100).toFixed(3)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm" data-testid="label-coherence">Coherence</span>
              <span 
                className={`text-sm font-mono ${state.coherence > 0.99 ? 'text-green-400' : 'text-yellow-400'}`}
                data-testid="value-coherence"
              >
                {(state.coherence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm" data-testid="label-privacy-amplification">Privacy Amplification</span>
              <span className="text-sm font-mono text-green-400" data-testid="value-privacy-amplification">
                {isActive ? 'Active' : 'Ready'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={handleStart}
            disabled={isAnimating}
            className="bg-secondary text-foreground hover:bg-secondary/80"
            data-testid="button-start-distribution"
          >
            {isAnimating ? 'Starting...' : 'Start Distribution'}
          </Button>
          <Button
            variant="outline"
            onClick={onViewLogs}
            data-testid="button-view-logs"
          >
            View Logs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
