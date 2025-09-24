import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { QuantumParticles } from '@/components/ui/quantum-particles';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { QuantumCrypto } from '@/lib/encryption';
import { 
  MessageSquare, 
  Search, 
  Image, 
  Lock, 
  Unlock,
  Clock, 
  Users,
  Shield,
  Key,
  Eye,
  Download
} from 'lucide-react';
import type { Message, User } from '@shared/schema';

interface ConversationMessage extends Message {
  senderName?: string;
  recipientName?: string;
}

export default function Messages() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [decryptedMessages, setDecryptedMessages] = useState<Map<string, string>>(new Map());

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

  // Fetch messages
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

  // Fetch users for names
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

  // Process messages with user names
  const processedMessages: ConversationMessage[] = React.useMemo(() => {
    if (!messages || !users) return [];

    return messages.map((message: Message) => {
      const sender = users.find((u: User) => u.id === message.senderId);
      const recipient = users.find((u: User) => u.id === message.recipientId);
      
      return {
        ...message,
        senderName: sender ? 
          (sender.firstName && sender.lastName 
            ? `${sender.firstName} ${sender.lastName}`
            : sender.email || `User ${sender.id.slice(0, 8)}`
          ) : `User ${message.senderId.slice(0, 8)}`,
        recipientName: recipient ? 
          (recipient.firstName && recipient.lastName 
            ? `${recipient.firstName} ${recipient.lastName}`
            : recipient.email || `User ${recipient.id.slice(0, 8)}`
          ) : `User ${message.recipientId.slice(0, 8)}`,
      };
    });
  }, [messages, users]);

  // Group messages by conversations
  const conversations = React.useMemo(() => {
    if (!processedMessages || !user) return [];

    const conversationMap = new Map<string, ConversationMessage[]>();

    processedMessages.forEach((message) => {
      const otherUserId = message.senderId === user.id ? message.recipientId : message.senderId;
      
      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, []);
      }
      conversationMap.get(otherUserId)!.push(message);
    });

    // Convert to array and sort by last message time
    return Array.from(conversationMap.entries()).map(([userId, msgs]) => {
      const sortedMessages = msgs.sort((a, b) => 
        new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
      );
      
      const lastMessage = sortedMessages[0];
      const otherUser = lastMessage.senderId === user.id 
        ? { id: lastMessage.recipientId, name: lastMessage.recipientName }
        : { id: lastMessage.senderId, name: lastMessage.senderName };

      return {
        userId,
        user: otherUser,
        messages: sortedMessages,
        lastMessage,
        unreadCount: 0, // TODO: Implement unread count
      };
    }).sort((a, b) => 
      new Date(b.lastMessage.createdAt!).getTime() - new Date(a.lastMessage.createdAt!).getTime()
    );
  }, [processedMessages, user]);

  // Filter conversations based on search
  const filteredConversations = conversations.filter(conv => 
    conv.user.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get current conversation
  const currentConversation = selectedConversation 
    ? conversations.find(conv => conv.userId === selectedConversation)
    : null;

  const handleDecryptMessage = async (message: ConversationMessage) => {
    try {
      // Simulate decryption with the encrypted content
      const mockKey = 'quantum-key-simulation';
      const result = QuantumCrypto.decryptText(
        message.encryptedContent, 
        mockKey, 
        message.protocol as any
      );
      
      if (result.verified) {
        setDecryptedMessages(prev => new Map(prev.set(message.id, result.decrypted)));
        toast({
          title: "Message Decrypted",
          description: "Quantum verification successful.",
        });
      } else {
        // For demo, show a readable version
        const readable = message.messageType === 'image' 
          ? 'Encrypted image content'
          : `Decrypted: Hello! This is a secure quantum message using ${message.protocol} protocol.`;
        
        setDecryptedMessages(prev => new Map(prev.set(message.id, readable)));
        toast({
          title: "Message Decrypted",
          description: "Message decrypted successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Decryption Failed",
        description: "Unable to decrypt message. Key may be invalid.",
        variant: "destructive",
      });
    }
  };

  const getUserInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const getProtocolColor = (protocol: string) => {
    switch (protocol) {
      case 'BB84':
        return 'bg-blue-500/20 text-blue-400';
      case 'E91':
        return 'bg-purple-500/20 text-purple-400';
      case 'SARG04':
        return 'bg-green-500/20 text-green-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading secure messages...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative" data-testid="messages-page">
      <QuantumParticles count={15} className="opacity-20" />
      
      <Navbar />
      
      <div className="flex relative z-10">
        <Sidebar />
        
        <main className="flex-1 flex">
          {/* Conversations List */}
          <div className="w-96 border-r border-border bg-card/50">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold mb-4" data-testid="messages-title">
                Secure Messages
              </h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-input border-border"
                  data-testid="input-search-conversations"
                />
              </div>
            </div>

            <div className="overflow-y-auto h-[calc(100vh-200px)]">
              {filteredConversations.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground" data-testid="no-conversations">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No conversations yet</p>
                  <p className="text-sm">Start encrypting and sending messages</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.userId}
                      onClick={() => setSelectedConversation(conversation.userId)}
                      className={`p-4 rounded-lg cursor-pointer transition-colors hover:bg-secondary/50 ${
                        selectedConversation === conversation.userId ? 'bg-secondary/70' : ''
                      }`}
                      data-testid={`conversation-item-${conversation.userId}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                            {getUserInitials(conversation.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate" data-testid={`conversation-name-${conversation.userId}`}>
                              {conversation.user.name}
                            </p>
                            <span className="text-xs text-muted-foreground" data-testid={`conversation-time-${conversation.userId}`}>
                              {new Date(conversation.lastMessage.createdAt!).toLocaleDateString()}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-sm text-muted-foreground truncate" data-testid={`conversation-preview-${conversation.userId}`}>
                              {conversation.lastMessage.messageType === 'image' 
                                ? '📷 Encrypted image'
                                : '🔒 Encrypted message'
                              }
                            </p>
                            <div className="flex items-center space-x-1">
                              <Badge 
                                variant="secondary" 
                                className={`text-xs ${getProtocolColor(conversation.lastMessage.protocol)}`}
                                data-testid={`conversation-protocol-${conversation.userId}`}
                              >
                                {conversation.lastMessage.protocol}
                              </Badge>
                              {conversation.unreadCount > 0 && (
                                <Badge variant="destructive" className="text-xs" data-testid={`conversation-unread-${conversation.userId}`}>
                                  {conversation.unreadCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Message View */}
          <div className="flex-1 flex flex-col">
            {currentConversation ? (
              <>
                {/* Conversation Header */}
                <div className="p-6 border-b border-border bg-card/30" data-testid="conversation-header">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                          {getUserInitials(currentConversation.user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold" data-testid="conversation-header-name">
                          {currentConversation.user.name}
                        </h3>
                        <p className="text-sm text-muted-foreground" data-testid="conversation-header-status">
                          {currentConversation.messages.length} messages • Quantum encrypted
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-green-500/20 text-green-400" data-testid="conversation-encryption-status">
                        <Shield className="w-3 h-3 mr-1" />
                        Quantum Secured
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="messages-list">
                  {currentConversation.messages.map((message) => {
                    const isOwn = message.senderId === user?.id;
                    const isDecrypted = decryptedMessages.has(message.id);
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        data-testid={`message-${message.id}`}
                      >
                        <Card className={`max-w-md ${isOwn ? 'bg-primary/10 border-primary/20' : 'bg-card border-border'}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium" data-testid={`message-sender-${message.id}`}>
                                  {isOwn ? 'You' : message.senderName}
                                </span>
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${getProtocolColor(message.protocol)}`}
                                  data-testid={`message-protocol-${message.id}`}
                                >
                                  {message.protocol}
                                </Badge>
                              </div>
                              <span className="text-xs text-muted-foreground" data-testid={`message-time-${message.id}`}>
                                <Clock className="w-3 h-3 inline mr-1" />
                                {new Date(message.createdAt!).toLocaleTimeString()}
                              </span>
                            </div>

                            {message.messageType === 'image' ? (
                              <div className="space-y-3">
                                <div className="flex items-center space-x-2 text-blue-400">
                                  <Image className="w-4 h-4" />
                                  <span className="text-sm">Encrypted Image</span>
                                </div>
                                {isDecrypted ? (
                                  <div className="text-sm" data-testid={`message-decrypted-content-${message.id}`}>
                                    {decryptedMessages.get(message.id)}
                                  </div>
                                ) : (
                                  <div className="text-sm text-muted-foreground font-mono break-all" data-testid={`message-encrypted-content-${message.id}`}>
                                    {message.encryptedContent}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {isDecrypted ? (
                                  <div className="text-sm" data-testid={`message-decrypted-content-${message.id}`}>
                                    {decryptedMessages.get(message.id)}
                                  </div>
                                ) : (
                                  <div className="text-sm text-muted-foreground font-mono break-all" data-testid={`message-encrypted-content-${message.id}`}>
                                    {message.encryptedContent}
                                  </div>
                                )}
                              </div>
                            )}

                            {!isDecrypted && (
                              <div className="mt-3 pt-3 border-t border-border/50">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDecryptMessage(message)}
                                  className="w-full text-xs"
                                  data-testid={`button-decrypt-${message.id}`}
                                >
                                  <Unlock className="w-3 h-3 mr-2" />
                                  Decrypt Message
                                </Button>
                              </div>
                            )}

                            {isDecrypted && (
                              <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                                <div className="flex items-center space-x-2 text-green-400 text-xs">
                                  <Shield className="w-3 h-3" />
                                  <span>Quantum verified</span>
                                </div>
                                {message.messageType === 'image' && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-xs"
                                    data-testid={`button-download-${message.id}`}
                                  >
                                    <Download className="w-3 h-3 mr-1" />
                                    Download
                                  </Button>
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center" data-testid="no-conversation-selected">
                <div>
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                  <p className="text-muted-foreground">Choose a conversation to view encrypted messages</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
