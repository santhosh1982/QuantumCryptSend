import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { QuantumParticles } from '@/components/ui/quantum-particles';
import { ProtocolCard } from '@/components/ui/protocol-card';
import { QuantumVisualization } from '@/components/ui/quantum-visualization';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { apiRequest } from '@/lib/queryClient';
import { QuantumProtocol, quantumSimulator } from '@/lib/quantum';
import { 
  Mail, 
  Key, 
  Shield, 
  Network,
  TrendingUp,
  Users,
  MessageSquare,
  Image,
  Clock
} from 'lucide-react';
import type { UserPreferences, Message, QuantumKey } from '@shared/schema';

export default function Dashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProtocol, setSelectedProtocol] = useState<QuantumProtocol>('BB84');
  const [quantumState, setQuantumState] = useState(quantumSimulator.getState());

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch user preferences
  const { data: preferences } = useQuery({
    queryKey: ['/api/preferences'],
    enabled: isAuthenticated,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  // Fetch recent messages
  const { data: messages } = useQuery({
    queryKey: ['/api/messages'],
    enabled: isAuthenticated,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  // Fetch quantum keys
  const { data: quantumKeys } = useQuery({
    queryKey: ['/api/quantum-keys'],
    enabled: isAuthenticated,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  // Update protocol mutation
  const updateProtocolMutation = useMutation({
    mutationFn: async (protocol: QuantumProtocol) => {
      await apiRequest('POST', '/api/preferences', {
        preferredProtocol: protocol,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/preferences'] });
      toast({
        title: "Protocol Updated",
        description: `Switched to ${selectedProtocol} protocol successfully.`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update protocol preferences.",
        variant: "destructive",
      });
    },
  });

  // Update quantum state periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setQuantumState(quantumSimulator.updateQuantumState());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Set selected protocol from preferences
  useEffect(() => {
    if (preferences?.preferredProtocol) {
      setSelectedProtocol(preferences.preferredProtocol as QuantumProtocol);
    }
  }, [preferences]);

  const handleProtocolChange = (protocol: QuantumProtocol) => {
    setSelectedProtocol(protocol);
    updateProtocolMutation.mutate(protocol);
  };

  const handleStartDistribution = () => {
    toast({
      title: "Key Distribution Started",
      description: "Quantum key distribution session initiated.",
    });
  };

  const handleViewLogs = () => {
    toast({
      title: "Quantum Logs",
      description: "Viewing quantum key distribution logs...",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quantum systems...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const stats = [
    {
      title: 'Encrypted Messages',
      value: messages?.length || 0,
      icon: Mail,
      color: 'text-primary',
      bgColor: 'bg-primary/20',
    },
    {
      title: 'Active Keys',
      value: quantumKeys?.length || 0,
      icon: Key,
      color: 'text-accent',
      bgColor: 'bg-accent/20',
    },
    {
      title: 'Security Level',
      value: '99.9%',
      icon: Shield,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      title: 'Protocols',
      value: '3',
      icon: Network,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
  ];

  const recentMessages = (messages || []).slice(0, 3);

  return (
    <div className="min-h-screen bg-background relative" data-testid="dashboard-page">
      <QuantumParticles count={15} className="opacity-20" />
      
      <Navbar />
      
      <div className="flex relative z-10">
        <Sidebar selectedProtocol={selectedProtocol} />
        
        <main className="flex-1 p-6 lg:p-8">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="dashboard-title">
              Quantum Cryptography Dashboard
            </h1>
            <p className="text-muted-foreground" data-testid="dashboard-description">
              Welcome back, {user?.firstName || 'User'}! Secure communications through quantum entanglement and cryptographic protocols
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="border-border" data-testid={`stat-card-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground" data-testid={`stat-title-${index}`}>
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold" data-testid={`stat-value-${index}`}>
                        {stat.value}
                      </p>
                    </div>
                    <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Interface Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Quantum Protocol Selection */}
            <Card className="border-border" data-testid="protocol-selection-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Network className="w-5 h-5 text-primary" />
                  <span>Quantum Protocol Selection</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ProtocolCard
                  protocol="BB84"
                  isActive={selectedProtocol === 'BB84'}
                  isSelected={selectedProtocol === 'BB84'}
                  onSelect={handleProtocolChange}
                />
                <ProtocolCard
                  protocol="E91"
                  isActive={selectedProtocol === 'E91'}
                  isSelected={selectedProtocol === 'E91'}
                  onSelect={handleProtocolChange}
                />
                <ProtocolCard
                  protocol="SARG04"
                  isActive={selectedProtocol === 'SARG04'}
                  isSelected={selectedProtocol === 'SARG04'}
                  onSelect={handleProtocolChange}
                />
              </CardContent>
            </Card>

            {/* Quantum Key Distribution */}
            <QuantumVisualization
              protocol={selectedProtocol}
              isActive={true}
              onStart={handleStartDistribution}
              onViewLogs={handleViewLogs}
            />
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* System Status */}
            <Card className="border-border" data-testid="system-status-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  <span>System Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Quantum Coherence</span>
                  <span className="text-sm font-mono text-green-400" data-testid="coherence-value">
                    {(quantumState.coherence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Error Rate (QBER)</span>
                  <span className="text-sm font-mono text-green-400" data-testid="error-rate-value">
                    {(quantumState.errorRate * 100).toFixed(3)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Key Generation Rate</span>
                  <span className="text-sm font-mono text-blue-400" data-testid="key-rate-value">
                    {(quantumState.keyGenerationRate / 1000).toFixed(1)} Mb/s
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Network Status</span>
                  <span className="text-sm font-mono text-green-400" data-testid="network-status-value">
                    Stable
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Recent Messages */}
            <Card className="lg:col-span-2 border-border" data-testid="recent-messages-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-accent" />
                  <span>Recent Messages</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentMessages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground" data-testid="no-messages">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No messages yet</p>
                    <p className="text-sm">Start encrypting and sending secure messages</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentMessages.map((message, index) => (
                      <div
                        key={message.id}
                        className="border border-border rounded-lg p-4 hover:bg-secondary/30 transition-colors cursor-pointer"
                        data-testid={`message-item-${index}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                              <Users className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-sm" data-testid={`message-sender-${index}`}>
                                User {message.senderId.slice(0, 8)}
                              </p>
                              <p className="text-xs text-muted-foreground" data-testid={`message-time-${index}`}>
                                <Clock className="w-3 h-3 inline mr-1" />
                                {new Date(message.createdAt!).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {message.messageType === 'image' ? (
                              <Image className="w-4 h-4 text-blue-400" />
                            ) : (
                              <Shield className="w-4 h-4 text-green-400" />
                            )}
                            <span className="text-xs text-green-400" data-testid={`message-status-${index}`}>
                              Encrypted
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`message-content-${index}`}>
                          {message.messageType === 'image' 
                            ? 'Encrypted image file' 
                            : 'Encrypted message content'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
