import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  Network, 
  Activity, 
  Key, 
  Zap,
  Shield,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Settings
} from 'lucide-react';
import type { ProtocolSession, QuantumKey } from '@shared/schema';

export default function Protocols() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProtocol, setSelectedProtocol] = useState<QuantumProtocol>('BB84');
  const [quantumState, setQuantumState] = useState(quantumSimulator.getState());
  const [activeSession, setActiveSession] = useState<string | null>(null);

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

  // Fetch protocol sessions
  const { data: protocolSessions } = useQuery({
    queryKey: ['/api/protocol-sessions'],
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

  // Fetch users for protocol sessions
  const { data: users } = useQuery({
    queryKey: ['/api/users'],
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

  // Generate quantum key mutation
  const generateKeyMutation = useMutation({
    mutationFn: async (protocol: QuantumProtocol) => {
      return await apiRequest('POST', '/api/quantum-keys', { protocol });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quantum-keys'] });
      toast({
        title: "Quantum Key Generated",
        description: `New ${selectedProtocol} quantum key generated successfully.`,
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
        description: "Failed to generate quantum key. Please try again.",
        variant: "destructive",
      });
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
        description: `Default protocol changed to ${selectedProtocol}.`,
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

  // Start protocol session mutation
  const startSessionMutation = useMutation({
    mutationFn: async (data: { responderId: string; protocol: QuantumProtocol }) => {
      return await apiRequest('POST', '/api/protocol-sessions', data);
    },
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: ['/api/protocol-sessions'] });
      setActiveSession(session.id);
      toast({
        title: "Protocol Session Started",
        description: `${selectedProtocol} key distribution session initiated.`,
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
        description: "Failed to start protocol session. Please try again.",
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

  const handleGenerateKey = () => {
    generateKeyMutation.mutate(selectedProtocol);
  };

  const handleStartSession = () => {
    if (users && users.length > 0) {
      // Start session with first available user for demo
      const responderId = users[0].id;
      startSessionMutation.mutate({
        responderId,
        protocol: selectedProtocol,
      });
    } else {
      toast({
        title: "No Users Available",
        description: "No other users available for key distribution session.",
        variant: "destructive",
      });
    }
  };

  const handleViewLogs = () => {
    toast({
      title: "Protocol Logs",
      description: "Viewing quantum protocol session logs...",
    });
  };

  const getProtocolMetrics = (protocol: QuantumProtocol) => {
    return quantumSimulator.getProtocolMetrics(protocol);
  };

  const getSessionStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400';
      case 'completed':
        return 'bg-blue-500/20 text-blue-400';
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quantum protocols...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const protocolStats = [
    {
      title: 'Active Keys',
      value: quantumKeys?.filter((key: QuantumKey) => key.status === 'active').length || 0,
      icon: Key,
      color: 'text-primary',
      bgColor: 'bg-primary/20',
    },
    {
      title: 'Protocol Sessions',
      value: protocolSessions?.length || 0,
      icon: Network,
      color: 'text-accent',
      bgColor: 'bg-accent/20',
    },
    {
      title: 'Key Generation Rate',
      value: `${(quantumState.keyGenerationRate / 1000).toFixed(1)} Mb/s`,
      icon: Zap,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      title: 'Quantum Coherence',
      value: `${(quantumState.coherence * 100).toFixed(1)}%`,
      icon: Activity,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
  ];

  return (
    <div className="min-h-screen bg-background relative" data-testid="protocols-page">
      <QuantumParticles count={15} className="opacity-20" />
      
      <Navbar />
      
      <div className="flex relative z-10">
        <Sidebar selectedProtocol={selectedProtocol} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="protocols-title">
              Quantum Protocol Management
            </h1>
            <p className="text-muted-foreground" data-testid="protocols-description">
              Configure and monitor quantum key distribution protocols and sessions
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {protocolStats.map((stat, index) => (
              <Card key={index} className="border-border" data-testid={`protocol-stat-card-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground" data-testid={`protocol-stat-title-${index}`}>
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold" data-testid={`protocol-stat-value-${index}`}>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Protocol Configuration */}
            <Card className="border-border" data-testid="protocol-configuration-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-primary" />
                  <span>Protocol Configuration</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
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
                </div>

                {/* Protocol Details */}
                <Card className="bg-secondary/50 border-border" data-testid="protocol-details-card">
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3">Protocol Details</h4>
                    <div className="space-y-2 text-sm">
                      {(() => {
                        const metrics = getProtocolMetrics(selectedProtocol);
                        return (
                          <>
                            <div className="flex justify-between">
                              <span>Security Level:</span>
                              <Badge variant="secondary" data-testid="protocol-security-level">
                                {metrics.security}
                              </Badge>
                            </div>
                            <div className="flex justify-between">
                              <span>Speed:</span>
                              <span className="text-muted-foreground" data-testid="protocol-speed">
                                {metrics.speed}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Error Tolerance:</span>
                              <span className="text-muted-foreground" data-testid="protocol-error-tolerance">
                                {metrics.errorTolerance ? `${(metrics.errorTolerance * 100).toFixed(1)}%` : 'N/A'}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  <Button
                    onClick={handleGenerateKey}
                    disabled={generateKeyMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-generate-key"
                  >
                    {generateKeyMutation.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    ) : (
                      <Key className="w-4 h-4 mr-2" />
                    )}
                    Generate Quantum Key
                  </Button>
                  
                  <Button
                    onClick={handleStartSession}
                    disabled={startSessionMutation.isPending}
                    variant="outline"
                    className="w-full"
                    data-testid="button-start-session"
                  >
                    {startSessionMutation.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                    ) : (
                      <Network className="w-4 h-4 mr-2" />
                    )}
                    Start Key Distribution
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quantum Visualization */}
            <QuantumVisualization
              protocol={selectedProtocol}
              isActive={!!activeSession}
              onStart={handleStartSession}
              onViewLogs={handleViewLogs}
            />
          </div>

          {/* Protocol Sessions */}
          <Card className="border-border" data-testid="protocol-sessions-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-accent" />
                <span>Recent Protocol Sessions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!protocolSessions || protocolSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="no-sessions">
                  <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No protocol sessions yet</p>
                  <p className="text-sm">Start a key distribution session to begin</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {protocolSessions.slice(0, 5).map((session: ProtocolSession, index: number) => (
                    <Card key={session.id} className="bg-secondary/30 border-border" data-testid={`session-item-${index}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Network className="w-5 h-5 text-primary" />
                            <div>
                              <p className="font-medium" data-testid={`session-protocol-${index}`}>
                                {session.protocol} Protocol Session
                              </p>
                              <p className="text-sm text-muted-foreground" data-testid={`session-time-${index}`}>
                                <Clock className="w-3 h-3 inline mr-1" />
                                {new Date(session.createdAt!).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant="secondary" 
                            className={getSessionStatusColor(session.status || 'active')}
                            data-testid={`session-status-${index}`}
                          >
                            {session.status || 'active'}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Key Rate:</span>
                            <p className="font-medium" data-testid={`session-key-rate-${index}`}>
                              {session.keyGenerationRate ? `${(session.keyGenerationRate / 1000).toFixed(1)} Mb/s` : 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Error Rate:</span>
                            <p className="font-medium" data-testid={`session-error-rate-${index}`}>
                              {session.errorRate || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Photon Count:</span>
                            <p className="font-medium" data-testid={`session-photon-count-${index}`}>
                              {session.sessionData?.photonCount || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Coherence:</span>
                            <p className="font-medium" data-testid={`session-coherence-${index}`}>
                              {session.sessionData?.coherenceTime ? `${session.sessionData.coherenceTime}ms` : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {session.status === 'active' && (
                          <div className="mt-3">
                            <Progress value={75} className="h-2" data-testid={`session-progress-${index}`} />
                            <p className="text-xs text-muted-foreground mt-1">Key distribution in progress...</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
