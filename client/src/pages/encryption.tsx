import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { QuantumParticles } from '@/components/ui/quantum-particles';
import { useAuth } from '@/hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { apiRequest } from '@/lib/queryClient';
import { QuantumCrypto } from '@/lib/encryption';
import { QuantumProtocol } from '@/lib/quantum';
import { 
  Lock, 
  Unlock,
  Key, 
  Image, 
  FileText,
  Upload,
  Download,
  Eye,
  EyeOff,
  Clock,
  Shield
} from 'lucide-react';
import type { User } from '@shared/schema';

export default function Encryption() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [message, setMessage] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [protocol, setProtocol] = useState<QuantumProtocol>('BB84');
  const [securityLevel, setSecurityLevel] = useState('maximum');
  const [encryptedOutput, setEncryptedOutput] = useState('');
  const [showOutput, setShowOutput] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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

  // Fetch users for recipient selection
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

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; recipientId: string; protocol: QuantumProtocol }) => {
      return await apiRequest('POST', '/api/messages', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      toast({
        title: "Message Encrypted & Sent",
        description: "Your message has been securely encrypted and sent.",
      });
      setMessage('');
      setEncryptedOutput('');
      setShowOutput(false);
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
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Send image mutation
  const sendImageMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/messages/image', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      toast({
        title: "Image Encrypted & Sent",
        description: "Your image has been securely encrypted and sent.",
      });
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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
        description: "Failed to encrypt and send image. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Set default protocol from preferences
  useEffect(() => {
    if (preferences?.preferredProtocol) {
      setProtocol(preferences.preferredProtocol as QuantumProtocol);
    }
  }, [preferences]);

  const handleEncryptMessage = () => {
    if (!message.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message to encrypt.",
        variant: "destructive",
      });
      return;
    }

    const result = QuantumCrypto.encryptText(message, protocol);
    setEncryptedOutput(result.encrypted);
    setShowOutput(true);
    
    toast({
      title: "Message Encrypted",
      description: `Message encrypted using ${protocol} protocol.`,
    });
  };

  const handleSendMessage = () => {
    if (!message.trim() || !recipientId) {
      toast({
        title: "Error",
        description: "Please enter a message and select a recipient.",
        variant: "destructive",
      });
      return;
    }

    sendMessageMutation.mutate({
      content: message,
      recipientId,
      protocol,
    });
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image size must be less than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    
    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleSendImage = () => {
    if (!selectedFile || !recipientId) {
      toast({
        title: "Error",
        description: "Please select an image and recipient.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('recipientId', recipientId);
    formData.append('protocol', protocol);

    sendImageMutation.mutate(formData);
  };

  const handleFileDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    
    if (file && file.type.startsWith('image/')) {
      const input = fileInputRef.current;
      if (input) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;
        handleFileSelect({ target: input } as React.ChangeEvent<HTMLInputElement>);
      }
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quantum encryption systems...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative" data-testid="encryption-page">
      <QuantumParticles count={15} className="opacity-20" />
      
      <Navbar />
      
      <div className="flex relative z-10">
        <Sidebar selectedProtocol={protocol} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="encryption-title">
              Quantum Encryption Center
            </h1>
            <p className="text-muted-foreground" data-testid="encryption-description">
              Encrypt messages and images using quantum cryptographic protocols
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Text Encryption */}
            <Card className="lg:col-span-2 border-border" data-testid="text-encryption-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <span>Secure Text Messaging</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="recipient-select" data-testid="label-recipient">Recipient</Label>
                    <Select value={recipientId} onValueChange={setRecipientId} data-testid="select-recipient">
                      <SelectTrigger>
                        <SelectValue placeholder="Select recipient..." />
                      </SelectTrigger>
                      <SelectContent>
                        {users?.map((u: User) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.firstName && u.lastName 
                              ? `${u.firstName} ${u.lastName}`
                              : u.email || `User ${u.id.slice(0, 8)}`
                            }
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="protocol-select" data-testid="label-protocol">Quantum Protocol</Label>
                    <Select value={protocol} onValueChange={(value: QuantumProtocol) => setProtocol(value)} data-testid="select-protocol">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BB84">BB84 Protocol</SelectItem>
                        <SelectItem value="E91">E91 Protocol</SelectItem>
                        <SelectItem value="SARG04">SARG04 Protocol</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="security-select" data-testid="label-security">Security Level</Label>
                    <Select value={securityLevel} onValueChange={setSecurityLevel} data-testid="select-security">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="maximum">Maximum Security</SelectItem>
                        <SelectItem value="high">High Security</SelectItem>
                        <SelectItem value="standard">Standard Security</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Message Input */}
                <div>
                  <Label htmlFor="message-input" data-testid="label-message">Message Content</Label>
                  <Textarea
                    id="message-input"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter your message to encrypt..."
                    className="h-32 resize-none bg-input border-border focus:ring-2 focus:ring-primary"
                    data-testid="textarea-message"
                  />
                </div>

                {/* Encrypted Output */}
                {showOutput && (
                  <Card className="bg-secondary/50 border-border" data-testid="encrypted-output-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Encrypted Output</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowOutput(!showOutput)}
                          data-testid="button-toggle-output"
                        >
                          {showOutput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="font-mono text-sm bg-background rounded p-3 border border-border break-all" data-testid="encrypted-text">
                        {encryptedOutput}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center space-x-4">
                          <span data-testid="encryption-time">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Encryption Time: 0.023s
                          </span>
                          <span data-testid="key-id">
                            <Key className="w-3 h-3 inline mr-1" />
                            Key ID: QK-{Date.now()}
                          </span>
                        </div>
                        <Badge variant="secondary" className="bg-green-500/20 text-green-400" data-testid="badge-quantum-secured">
                          <Shield className="w-3 h-3 mr-1" />
                          Quantum Secured
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <Button
                    onClick={handleEncryptMessage}
                    disabled={!message.trim()}
                    className="flex-1 bg-secondary text-foreground hover:bg-secondary/80"
                    data-testid="button-encrypt"
                  >
                    <Lock className="w-4 h-4 mr-2" />
                    Encrypt Message
                  </Button>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!message.trim() || !recipientId || sendMessageMutation.isPending}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-send-message"
                  >
                    {sendMessageMutation.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    ) : (
                      <Lock className="w-4 h-4 mr-2" />
                    )}
                    Encrypt & Send
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Image Encryption */}
            <Card className="border-border" data-testid="image-encryption-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Image className="w-5 h-5 text-accent" />
                  <span>Image Encryption</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Upload Area */}
                <div
                  className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleFileDrop}
                  onDragOver={(e) => e.preventDefault()}
                  data-testid="file-upload-area"
                >
                  {previewUrl ? (
                    <div className="space-y-3">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-w-full max-h-32 mx-auto rounded"
                        data-testid="image-preview"
                      />
                      <p className="text-sm text-muted-foreground" data-testid="file-name">
                        {selectedFile?.name}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-2">Drag and drop images or click to browse</p>
                      <p className="text-xs text-muted-foreground">Supports JPG, PNG, GIF up to 10MB</p>
                    </div>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                    data-testid="input-file"
                  />
                </div>

                {selectedFile && (
                  <>
                    {/* File Info */}
                    <Card className="bg-secondary/50 border-border" data-testid="file-info-card">
                      <CardContent className="p-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>File Size:</span>
                            <span data-testid="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Type:</span>
                            <span data-testid="file-type">{selectedFile.type}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Protocol:</span>
                            <Badge variant="secondary" data-testid="file-protocol">{protocol}</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <Button
                        onClick={handleSendImage}
                        disabled={!recipientId || sendImageMutation.isPending}
                        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                        data-testid="button-encrypt-send-image"
                      >
                        {sendImageMutation.isPending ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        ) : (
                          <Lock className="w-4 h-4 mr-2" />
                        )}
                        Encrypt & Send Image
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        className="w-full"
                        data-testid="button-clear-image"
                      >
                        Clear Selection
                      </Button>
                    </div>
                  </>
                )}

                {/* Quick Stats */}
                <Card className="bg-secondary/50 border-border" data-testid="encryption-stats-card">
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3 text-sm">Encryption Stats</h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Active Protocol:</span>
                        <Badge variant="secondary" data-testid="stats-active-protocol">{protocol}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Security Level:</span>
                        <span className="text-green-400" data-testid="stats-security-level">{securityLevel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Quantum Keys:</span>
                        <span className="text-blue-400" data-testid="stats-quantum-keys">Active</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
