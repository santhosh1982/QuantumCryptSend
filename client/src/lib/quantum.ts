// Quantum computing simulation utilities
export type QuantumProtocol = 'BB84' | 'E91' | 'SARG04';

export interface QuantumState {
  coherence: number;
  entanglement: boolean;
  errorRate: number;
  keyGenerationRate: number;
}

export class QuantumSimulator {
  private state: QuantumState;
  
  constructor() {
    this.state = {
      coherence: 0.997,
      entanglement: true,
      errorRate: 0.003,
      keyGenerationRate: 1200,
    };
  }

  // Simulate quantum key distribution
  generateQuantumKey(protocol: QuantumProtocol, length: number = 256): Uint8Array {
    const key = new Uint8Array(length);
    
    // Simulate quantum randomness with environmental factors
    for (let i = 0; i < length; i++) {
      let byte = 0;
      for (let bit = 0; bit < 8; bit++) {
        // Simulate quantum measurement with protocol-specific characteristics
        const measurement = this.simulateQuantumMeasurement(protocol);
        byte |= (measurement ? 1 : 0) << bit;
      }
      key[i] = byte;
    }
    
    return key;
  }

  private simulateQuantumMeasurement(protocol: QuantumProtocol): boolean {
    let bias = 0.5;
    
    // Different protocols have different characteristics
    switch (protocol) {
      case 'BB84':
        bias = 0.5 + (Math.random() - 0.5) * 0.01; // Slight bias simulation
        break;
      case 'E91':
        bias = 0.5 + (Math.random() - 0.5) * 0.005; // Better entanglement correlation
        break;
      case 'SARG04':
        bias = 0.5 + (Math.random() - 0.5) * 0.008; // Four-state protocol
        break;
    }
    
    return Math.random() < bias;
  }

  // Simulate quantum state evolution
  updateQuantumState(): QuantumState {
    // Simulate coherence decay and noise
    this.state.coherence = Math.max(0.95, this.state.coherence + (Math.random() - 0.5) * 0.001);
    this.state.errorRate = Math.max(0.001, Math.min(0.01, this.state.errorRate + (Math.random() - 0.5) * 0.0005));
    this.state.keyGenerationRate = Math.max(800, Math.min(2000, this.state.keyGenerationRate + (Math.random() - 0.5) * 50));
    
    return { ...this.state };
  }

  getState(): QuantumState {
    return { ...this.state };
  }

  // Simulate protocol-specific metrics
  getProtocolMetrics(protocol: QuantumProtocol): { 
    security: string; 
    speed: string; 
    complexity: string; 
    description?: string; 
    advantages?: string[]; 
    errorTolerance?: number; 
  } {
    const baseMetrics = {
      security: 'High',
      speed: 'Fast',
      complexity: 'Medium',
    };

    switch (protocol) {
      case 'BB84':
        return {
          ...baseMetrics,
          description: 'Quantum key distribution using polarized photons',
          advantages: ['Well-tested', 'Fast implementation', 'Good security'],
          errorTolerance: 0.11,
        };
      case 'E91':
        return {
          ...baseMetrics,
          security: 'Ultra High',
          speed: 'Medium',
          complexity: 'High',
          description: 'Entanglement-based quantum cryptography',
          advantages: ['Maximum security', 'Bell inequality testing', 'Intrinsic authentication'],
          errorTolerance: 0.15,
        };
      case 'SARG04':
        return {
          ...baseMetrics,
          security: 'Enhanced',
          description: 'Enhanced security with four-state protocol',
          advantages: ['Enhanced security', 'Better error tolerance', 'Improved key rates'],
          errorTolerance: 0.27,
        };
      default:
        return baseMetrics;
    }
  }
}

export const quantumSimulator = new QuantumSimulator();
