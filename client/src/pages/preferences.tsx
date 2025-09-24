import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { QuantumParticles } from '@/components/ui/quantum-particles';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { apiRequest } from '@/lib/queryClient';
import { QuantumProtocol } from '@/lib/quantum';
import { 
  Settings, 
  Shield, 
  Key, 
  Network,
  Zap,
  Activity,
  User,
  Lock,
  Bell,
  Monitor,
  Palette,
  Save
} from 'lucide-react';
import type { UserPreferences } from '@shared/schema';

export default function Preferences() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [formData, setFormData] = useState({
    preferredProtocol: 'BB84' as QuantumProtocol,
    securityLevel: 'maximum',
    keyGenerationRate: 1200,
    errorCorrectionEnabled: true,
    autoKeyRotation: true,
    keyExpirationDays: 7,
    notificationsEnabled: true,
    quantumAlertsEnabled: true,
    darkMode: true,
    animationsEnabled: true,
  });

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
  const { data: preferences, isLoading: preferencesLoading } = useQuery({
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

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/preferences', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/preferences'] });
      toast({
        title: "Preferences Updated",
        description: "Your quantum preferences have been saved successfully.",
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
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Load preferences into form
  useEffect(() => {
    if (preferences) {
      setFormData({
        preferredProtocol: (preferences.preferredProtocol as QuantumProtocol) || 'BB84',
        securityLevel: preferences.securityLevel || 'maximum',
        keyGenerationRate: preferences.keyGenerationRate || 1200,
        errorCorrectionEnabled: preferences.errorCorrectionEnabled !== false,
        autoKeyRotation: true, // Default values for extended preferences
        keyExpirationDays: 7,
        notificationsEnabled: true,
        quantumAlertsEnabled: true,
        darkMode: true,
        animationsEnabled: true,
      });
    }
  }, [preferences]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Only submit core preferences that match the schema
    const corePreferences = {
      preferredProtocol: formData.preferredProtocol,
      securityLevel: formData.securityLevel,
      keyGenerationRate: formData.keyGenerationRate,
      errorCorrectionEnabled: formData.errorCorrectionEnabled,
    };

    updatePreferencesMutation.mutate(corePreferences);
  };

  const handleReset = () => {
    if (preferences) {
      setFormData({
        preferredProtocol: (preferences.preferredProtocol as QuantumProtocol) || 'BB84',
        securityLevel: preferences.securityLevel || 'maximum',
        keyGenerationRate: preferences.keyGenerationRate || 1200,
        errorCorrectionEnabled: preferences.errorCorrectionEnabled !== false,
        autoKeyRotation: true,
        keyExpirationDays: 7,
        notificationsEnabled: true,
        quantumAlertsEnabled: true,
        darkMode: true,
        animationsEnabled: true,
      });
    }
  };

  const getProtocolDescription = (protocol: QuantumProtocol) => {
    switch (protocol) {
      case 'BB84':
        return 'Polarized photon quantum key distribution - Fast and reliable';
      case 'E91':
        return 'Entanglement-based protocol - Maximum security with Bell inequality testing';
      case 'SARG04':
        return 'Four-state protocol - Enhanced error tolerance and key rates';
      default:
        return '';
    }
  };

  if (authLoading || preferencesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading preferences...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative" data-testid="preferences-page">
      <QuantumParticles count={15} className="opacity-20" />
      
      <Navbar />
      
      <div className="flex relative z-10">
        <Sidebar selectedProtocol={formData.preferredProtocol} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="preferences-title">
              Quantum Preferences
            </h1>
            <p className="text-muted-foreground" data-testid="preferences-description">
              Configure your quantum cryptography settings and system preferences
            </p>
          </div>

          <form onSubmit={handleSubmit} className="max-w-4xl space-y-8">
            {/* User Profile */}
            <Card className="border-border" data-testid="profile-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-primary" />
                  <span>User Profile</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label data-testid="label-user-name">Full Name</Label>
                    <div className="mt-2 p-3 bg-secondary/50 rounded-lg border border-border" data-testid="user-name">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user?.email || 'User'
                      }
                    </div>
                  </div>
                  <div>
                    <Label data-testid="label-user-email">Email Address</Label>
                    <div className="mt-2 p-3 bg-secondary/50 rounded-lg border border-border" data-testid="user-email">
                      {user?.email || 'Not provided'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quantum Protocol Settings */}
            <Card className="border-border" data-testid="quantum-protocol-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Network className="w-5 h-5 text-primary" />
                  <span>Quantum Protocol Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="preferred-protocol" data-testid="label-preferred-protocol">
                    Preferred Quantum Protocol
                  </Label>
                  <Select 
                    value={formData.preferredProtocol} 
                    onValueChange={(value: QuantumProtocol) => 
                      setFormData(prev => ({ ...prev, preferredProtocol: value }))
                    }
                    data-testid="select-preferred-protocol"
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BB84">BB84 Protocol</SelectItem>
                      <SelectItem value="E91">E91 Protocol</SelectItem>
                      <SelectItem value="SARG04">SARG04 Protocol</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground mt-2" data-testid="protocol-description">
                    {getProtocolDescription(formData.preferredProtocol)}
                  </p>
                </div>

                <div>
                  <Label htmlFor="security-level" data-testid="label-security-level">
                    Default Security Level
                  </Label>
                  <Select 
                    value={formData.securityLevel} 
                    onValueChange={(value) => 
                      setFormData(prev => ({ ...prev, securityLevel: value }))
                    }
                    data-testid="select-security-level"
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maximum">Maximum Security</SelectItem>
                      <SelectItem value="high">High Security</SelectItem>
                      <SelectItem value="standard">Standard Security</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label data-testid="label-key-generation-rate">
                    Key Generation Rate: {(formData.keyGenerationRate / 1000).toFixed(1)} Mb/s
                  </Label>
                  <Slider
                    value={[formData.keyGenerationRate]}
                    onValueChange={([value]) => 
                      setFormData(prev => ({ ...prev, keyGenerationRate: value }))
                    }
                    min={800}
                    max={2000}
                    step={100}
                    className="mt-2"
                    data-testid="slider-key-generation-rate"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0.8 Mb/s</span>
                    <span>2.0 Mb/s</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-error-correction">
                      Quantum Error Correction
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Enable automatic error correction for quantum keys
                    </p>
                  </div>
                  <Switch
                    checked={formData.errorCorrectionEnabled}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, errorCorrectionEnabled: checked }))
                    }
                    data-testid="switch-error-correction"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card className="border-border" data-testid="security-settings-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  <span>Security Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-auto-key-rotation">
                      Automatic Key Rotation
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically rotate quantum keys for enhanced security
                    </p>
                  </div>
                  <Switch
                    checked={formData.autoKeyRotation}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, autoKeyRotation: checked }))
                    }
                    data-testid="switch-auto-key-rotation"
                  />
                </div>

                <div>
                  <Label data-testid="label-key-expiration">
                    Key Expiration: {formData.keyExpirationDays} days
                  </Label>
                  <Slider
                    value={[formData.keyExpirationDays]}
                    onValueChange={([value]) => 
                      setFormData(prev => ({ ...prev, keyExpirationDays: value }))
                    }
                    min={1}
                    max={30}
                    step={1}
                    className="mt-2"
                    data-testid="slider-key-expiration"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>1 day</span>
                    <span>30 days</span>
                  </div>
                </div>

                <Card className="bg-secondary/50 border-border" data-testid="security-status-card">
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3 flex items-center">
                      <Lock className="w-4 h-4 mr-2" />
                      Current Security Status
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Protocol:</span>
                        <Badge variant="secondary" className="ml-2" data-testid="current-protocol">
                          {formData.preferredProtocol}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Level:</span>
                        <Badge variant="secondary" className="ml-2 bg-green-500/20 text-green-400" data-testid="current-security-level">
                          {formData.securityLevel}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Error Correction:</span>
                        <Badge 
                          variant="secondary" 
                          className={`ml-2 ${formData.errorCorrectionEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                          data-testid="current-error-correction"
                        >
                          {formData.errorCorrectionEnabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="border-border" data-testid="notification-settings-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-accent" />
                  <span>Notification Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-notifications">
                      System Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications for system events and updates
                    </p>
                  </div>
                  <Switch
                    checked={formData.notificationsEnabled}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, notificationsEnabled: checked }))
                    }
                    data-testid="switch-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-quantum-alerts">
                      Quantum Security Alerts
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Get alerts for quantum coherence issues and security events
                    </p>
                  </div>
                  <Switch
                    checked={formData.quantumAlertsEnabled}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, quantumAlertsEnabled: checked }))
                    }
                    data-testid="switch-quantum-alerts"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Interface Settings */}
            <Card className="border-border" data-testid="interface-settings-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Monitor className="w-5 h-5 text-blue-400" />
                  <span>Interface Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-dark-mode">
                      Dark Mode
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Use dark theme optimized for quantum interface
                    </p>
                  </div>
                  <Switch
                    checked={formData.darkMode}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, darkMode: checked }))
                    }
                    data-testid="switch-dark-mode"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label data-testid="label-animations">
                      Quantum Animations
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Enable particle animations and quantum visual effects
                    </p>
                  </div>
                  <Switch
                    checked={formData.animationsEnabled}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, animationsEnabled: checked }))
                    }
                    data-testid="switch-animations"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                data-testid="button-reset"
              >
                Reset to Defaults
              </Button>
              
              <div className="flex space-x-4">
                <Button
                  type="submit"
                  disabled={updatePreferencesMutation.isPending}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-save"
                >
                  {updatePreferencesMutation.isPending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Preferences
                </Button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
