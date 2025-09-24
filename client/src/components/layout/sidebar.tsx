import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Lock, 
  Key, 
  TrendingUp, 
  Activity,
  Shield,
  Zap,
  Network
} from 'lucide-react';
import { QuantumProtocol, quantumSimulator } from '@/lib/quantum';
import { Link, useLocation } from 'wouter';

interface SidebarProps {
  selectedProtocol?: QuantumProtocol;
  className?: string;
}

export function Sidebar({ selectedProtocol = 'BB84', className = "" }: SidebarProps) {
  const [location] = useLocation();
  const state = quantumSimulator.getState();

  const sidebarItems = [
    { path: '/encryption', icon: Lock, label: 'Encrypt Message' },
    { path: '/protocols', icon: Key, label: 'Generate Keys' },
    { path: '/dashboard', icon: TrendingUp, label: 'View Analytics' },
  ];

  return (
    <aside className={`w-64 bg-card/50 backdrop-blur-lg border-r border-border p-6 hidden lg:block ${className}`}>
      <div className="space-y-6">
        {/* Quantum Status */}
        <Card className="bg-secondary/50 border-border" data-testid="quantum-status-card">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3" data-testid="quantum-status-title">
              Quantum Status
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm" data-testid="label-entanglement">Entanglement</span>
                <div 
                  className={`w-2 h-2 rounded-full ${state.entanglement ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}
                  data-testid="indicator-entanglement"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm" data-testid="label-key-distribution">Key Distribution</span>
                <div 
                  className="w-2 h-2 bg-primary rounded-full animate-pulse"
                  data-testid="indicator-key-distribution"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm" data-testid="label-coherence-sidebar">Coherence</span>
                <span 
                  className="text-sm text-green-400"
                  data-testid="value-coherence-sidebar"
                >
                  {(state.coherence * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Protocols */}
        <Card className="bg-secondary/50 border-border" data-testid="active-protocols-card">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3" data-testid="active-protocols-title">
              Active Protocols
            </h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-2 h-2 rounded-full ${selectedProtocol === 'BB84' ? 'bg-primary' : 'bg-muted'}`}
                  data-testid="indicator-bb84"
                />
                <span className="text-sm" data-testid="protocol-bb84">BB84</span>
              </div>
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-2 h-2 rounded-full ${selectedProtocol === 'E91' ? 'bg-accent' : 'bg-muted'}`}
                  data-testid="indicator-e91"
                />
                <span className="text-sm" data-testid="protocol-e91">E91</span>
              </div>
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-2 h-2 rounded-full ${selectedProtocol === 'SARG04' ? 'bg-green-400' : 'bg-muted'}`}
                  data-testid="indicator-sarg04"
                />
                <span className="text-sm" data-testid="protocol-sarg04">SARG04</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground mb-3" data-testid="quick-actions-title">
            Quick Actions
          </h3>
          {sidebarItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <Button
                variant="ghost"
                className={`w-full justify-start px-3 py-2 hover:bg-secondary/50 transition-colors ${
                  location === item.path ? 'bg-secondary/50 text-primary' : ''
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="w-4 h-4 mr-3 text-current" />
                {item.label}
              </Button>
            </Link>
          ))}
        </div>

        {/* System Metrics */}
        <Card className="bg-secondary/50 border-border" data-testid="system-metrics-card">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3" data-testid="system-metrics-title">
              System Metrics
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Shield className="w-3 h-3 text-green-400" />
                  <span className="text-xs" data-testid="label-security-level">Security Level</span>
                </div>
                <span className="text-xs text-green-400" data-testid="value-security-level">Maximum</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Zap className="w-3 h-3 text-blue-400" />
                  <span className="text-xs" data-testid="label-throughput">Throughput</span>
                </div>
                <span className="text-xs text-blue-400" data-testid="value-throughput">
                  {(state.keyGenerationRate / 1000).toFixed(1)} Mb/s
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Network className="w-3 h-3 text-purple-400" />
                  <span className="text-xs" data-testid="label-network-status">Network</span>
                </div>
                <span className="text-xs text-green-400" data-testid="value-network-status">Stable</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
