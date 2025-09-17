import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Send, MessageCircle, Package } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { ConversationWithDetails, Message } from "@shared/schema";

export default function MessagingInterface() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithDetails | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const { data: conversations, isLoading: conversationsLoading, error: conversationsError } = useQuery({
    queryKey: ['/api/conversations'],
    retry: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { receiverId: string; listingId: string; content: string }) => {
      return await apiRequest('POST', '/api/messages', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      setNewMessage("");
    },
    onError: (error) => {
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

  // Handle unauthorized errors
  useEffect(() => {
    if (conversationsError && isUnauthorizedError(conversationsError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [conversationsError, toast]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || !user) return;

    const receiverId = selectedConversation.buyer.id === user.id 
      ? selectedConversation.seller.id 
      : selectedConversation.buyer.id;

    sendMessageMutation.mutate({
      receiverId,
      listingId: selectedConversation.listing.id,
      content: newMessage.trim(),
    });
  };

  const formatMessageTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getOtherUser = (conversation: ConversationWithDetails) => {
    if (!user) return conversation.buyer;
    return conversation.buyer.id === user.id ? conversation.seller : conversation.buyer;
  };

  if (conversationsLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading conversations...</div>
      </div>
    );
  }

  if (!conversations || conversations.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="text-center p-12">
          <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No Messages Yet</h3>
          <p className="text-muted-foreground">
            Start a conversation by contacting a material owner from their listing.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="h-[600px] overflow-hidden">
        <div className="flex h-full">
          {/* Conversations List */}
          <div className="w-80 border-r border-border flex-shrink-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-foreground">Messages</CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-2 pb-4">
                {conversations.map((conversation: ConversationWithDetails) => {
                  const otherUser = getOtherUser(conversation);
                  const lastMessage = conversation.messages[conversation.messages.length - 1];
                  const isActive = selectedConversation?.id === conversation.id;
                  
                  return (
                    <Button
                      key={conversation.id}
                      variant={isActive ? "secondary" : "ghost"}
                      className="w-full h-auto p-4 justify-start"
                      onClick={() => setSelectedConversation(conversation)}
                      data-testid={`button-conversation-${conversation.id}`}
                    >
                      <div className="flex items-start space-x-3 w-full">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={otherUser.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {otherUser.firstName?.[0] || otherUser.email?.[0]?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-foreground truncate">
                              {otherUser.firstName} {otherUser.lastName}
                            </p>
                            {lastMessage && (
                              <span className="text-xs text-muted-foreground">
                                {formatMessageTime(lastMessage.createdAt!)}
                              </span>
                            )}
                          </div>
                          {lastMessage && (
                            <p className="text-sm text-muted-foreground truncate">
                              {lastMessage.content}
                            </p>
                          )}
                          <p className="text-xs text-primary font-medium truncate mt-1">
                            {conversation.listing.title}
                          </p>
                        </div>
                        {lastMessage && !lastMessage.isRead && lastMessage.receiverId === user?.id && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={getOtherUser(selectedConversation).profileImageUrl || undefined} />
                      <AvatarFallback>
                        {getOtherUser(selectedConversation).firstName?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {getOtherUser(selectedConversation).firstName} {getOtherUser(selectedConversation).lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        About: {selectedConversation.listing.title}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {selectedConversation.messages.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      selectedConversation.messages.map((message: Message) => {
                        const isMyMessage = message.senderId === user?.id;
                        
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                            data-testid={`message-${message.id}`}
                          >
                            <div className="max-w-xs lg:max-w-md">
                              <div
                                className={`rounded-lg px-4 py-2 ${
                                  isMyMessage
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-foreground'
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                              </div>
                              <p
                                className={`text-xs text-muted-foreground mt-1 ${
                                  isMyMessage ? 'text-right' : 'text-left'
                                }`}
                              >
                                {formatMessageTime(message.createdAt!)}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-4 border-t border-border">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1"
                      disabled={sendMessageMutation.isPending}
                      data-testid="input-message"
                    />
                    <Button 
                      type="submit"
                      disabled={!newMessage.trim() || sendMessageMutation.isPending}
                      data-testid="button-send-message"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Select a Conversation</h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the left to start messaging.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
