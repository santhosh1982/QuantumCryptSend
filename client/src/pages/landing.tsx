import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QuantumParticles } from '@/components/ui/quantum-particles';
import { 
  Atom, 
  Shield, 
  Zap, 
  Lock, 
  Users, 
  TrendingUp,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

export default function Landing() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  const features = [
    {
      icon: Shield,
      title: 'Quantum Security',
      description: 'Unbreakable encryption using quantum mechanics principles'
    },
    {
      icon: Zap,
      title: 'Real-time Key Distribution',
      description: 'Instant quantum key generation and distribution'
    },
    {
      icon: Lock,
      title: 'Multiple Protocols',
      description: 'Support for BB84, E91, and SARG04 quantum protocols'
    },
    {
      icon: Users,
      title: 'Secure Messaging',
      description: 'End-to-end encrypted text and image communication'
    }
  ];

  const stats = [
    { label: 'Security Level', value: '99.9%', icon: Shield },
    { label: 'Key Generation', value: '1.2 Mb/s', icon: Zap },
    { label: 'Active Users', value: '10K+', icon: Users },
    { label: 'Messages Encrypted', value: '50M+', icon: Lock }
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden" data-testid="landing-page">
      {/* Background particles */}
      <QuantumParticles count={30} className="opacity-30" />
      
      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Hero Badge */}
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm" data-testid="hero-badge">
              <Atom className="w-4 h-4 mr-2" />
              Next-Generation Quantum Cryptography
            </Badge>

            {/* Hero Title */}
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent" data-testid="hero-title">
              Secure Communications with
              <br />
              Quantum Technology
            </h1>

            {/* Hero Description */}
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto" data-testid="hero-description">
              Experience unbreakable encryption powered by quantum mechanics. 
              Secure your messages with quantum key distribution protocols and 
              communicate with confidence in the quantum age.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button
                size="lg"
                onClick={handleLogin}
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-8 py-3"
                data-testid="button-get-started"
              >
                Get Started
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 px-8 py-3"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 bg-card/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center" data-testid={`stat-${index}`}>
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-foreground" data-testid={`stat-value-${index}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground" data-testid={`stat-label-${index}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="features-title">
              Quantum-Powered Features
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="features-description">
              Advanced quantum cryptography tools designed for maximum security and ease of use
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-border bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-200" data-testid={`feature-card-${index}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2" data-testid={`feature-title-${index}`}>
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid={`feature-description-${index}`}>
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Protocols Section */}
      <section className="relative z-10 py-20 bg-card/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="protocols-title">
              Supported Quantum Protocols
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="protocols-description">
              Choose from industry-standard quantum key distribution protocols
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* BB84 Protocol */}
            <Card className="border-border bg-card/50 backdrop-blur-sm" data-testid="protocol-bb84">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">BB84 Protocol</h3>
                  <Badge className="bg-primary/20 text-primary">Recommended</Badge>
                </div>
                <p className="text-muted-foreground mb-4">
                  Quantum key distribution using polarized photons with high security and fast implementation.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Fast key generation
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Well-tested security
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Easy implementation
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* E91 Protocol */}
            <Card className="border-border bg-card/50 backdrop-blur-sm" data-testid="protocol-e91">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">E91 Protocol</h3>
                  <Badge className="bg-purple-500/20 text-purple-400">Ultra Secure</Badge>
                </div>
                <p className="text-muted-foreground mb-4">
                  Entanglement-based quantum cryptography with maximum security and Bell inequality testing.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Maximum security
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Intrinsic authentication
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Bell inequality testing
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SARG04 Protocol */}
            <Card className="border-border bg-card/50 backdrop-blur-sm" data-testid="protocol-sarg04">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">SARG04 Protocol</h3>
                  <Badge className="bg-green-500/20 text-green-400">Enhanced</Badge>
                </div>
                <p className="text-muted-foreground mb-4">
                  Enhanced security with four-state protocol offering improved error tolerance and key rates.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Enhanced security
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Better error tolerance
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    Improved key rates
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="cta-title">
            Ready to Secure Your Communications?
          </h2>
          <p className="text-lg text-muted-foreground mb-8" data-testid="cta-description">
            Join the quantum revolution and protect your data with unbreakable encryption.
          </p>
          <Button
            size="lg"
            onClick={handleLogin}
            className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-8 py-3"
            data-testid="button-start-now"
          >
            Start Encrypting Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-gradient-to-br from-primary to-accent rounded flex items-center justify-center">
                <Atom className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-foreground">QuantumCrypt</span>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="footer-text">
              © 2024 QuantumCrypt. Securing the future with quantum technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
