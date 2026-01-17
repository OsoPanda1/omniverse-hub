import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Search, Plus, Users, Hash, Send, 
  Image, Mic, Paperclip, Smile, MoreVertical, Phone,
  Video, Settings, UserPlus, Bell, BellOff, X, Crown, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Navbar } from '@/components/Navbar';
import { useNavigate } from 'react-router-dom';

interface Conversation {
  id: string;
  type: string;
  title: string | null;
  avatar_url: string | null;
  last_message_at: string | null;
  is_active: boolean;
  unread_count?: number;
  last_message?: string;
  members?: { id: string; display_name: string; avatar_url: string }[];
}

interface Message {
  id: string;
  content: string | null;
  sender_id: string;
  created_at: string;
  message_type: string;
  media_url: string | null;
  sender?: { display_name: string; avatar_url: string };
}

interface Group {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  member_count: number;
  is_channel: boolean;
  channel_type: string;
  role?: string;
}

export default function Messages() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dms');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchConversations();
    fetchGroups();
  }, [user, navigate]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
      subscribeToMessages(selectedConversation);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('conversation_members')
        .select(`
          conversation_id,
          conversations (
            id, type, title, avatar_url, last_message_at, is_active
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      const convs = data
        ?.map((item) => item.conversations)
        .filter((c): c is Conversation => c !== null && c.type === 'dm');
      
      setConversations(convs || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          role,
          groups (
            id, name, description, avatar_url, member_count, is_channel, channel_type
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      const grps = data?.map((item) => {
        const g = item.groups as unknown as Omit<Group, 'role'>;
        return {
          ...g,
          role: item.role || undefined,
        };
      }).filter((g): g is Group => g !== null && g.id !== undefined);
      
      setGroups(grps || []);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const subscribeToMessages = (conversationId: string) => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((prev) => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation || !user) return;

    try {
      const { error } = await supabase.from('chat_messages').insert({
        conversation_id: selectedConversation,
        sender_id: user.id,
        content: messageInput.trim(),
        message_type: 'text',
      });

      if (error) throw error;
      setMessageInput('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const createGroup = async (name: string, description: string, isChannel: boolean) => {
    if (!user) return;

    try {
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .insert({
          name,
          description,
          owner_id: user.id,
          is_channel: isChannel,
          channel_type: isChannel ? 'public' : 'public',
        })
        .select()
        .single();

      if (groupError) throw groupError;

      // Add creator as owner
      await supabase.from('group_members').insert({
        group_id: group.id,
        user_id: user.id,
        role: 'owner',
      });

      setShowCreateGroup(false);
      fetchGroups();
    } catch (error) {
      console.error('Error creating group:', error);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="w-4 h-4 text-primary" />;
      case 'moderator':
        return <Shield className="w-4 h-4 text-secondary" />;
      default:
        return null;
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-20 h-screen flex">
        {/* Sidebar */}
        <div className="w-80 border-r border-border/50 flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-border/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar conversaciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="w-full justify-start px-4 py-2 border-b border-border/50 bg-transparent">
              <TabsTrigger value="dms" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                DMs
              </TabsTrigger>
              <TabsTrigger value="groups" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Grupos
              </TabsTrigger>
              <TabsTrigger value="channels" className="flex items-center gap-2">
                <Hash className="w-4 h-4" />
                Canales
              </TabsTrigger>
            </TabsList>

            {/* DMs List */}
            <TabsContent value="dms" className="flex-1 m-0">
              <ScrollArea className="h-full">
                <div className="p-2">
                  {filteredConversations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No tienes conversaciones</p>
                      <Button variant="outline" size="sm" className="mt-4">
                        <Plus className="w-4 h-4 mr-2" />
                        Nuevo mensaje
                      </Button>
                    </div>
                  ) : (
                    filteredConversations.map((conv) => (
                      <motion.div
                        key={conv.id}
                        whileHover={{ scale: 1.02 }}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedConversation === conv.id
                            ? 'bg-primary/20 border border-primary/50'
                            : 'hover:bg-card/50'
                        }`}
                        onClick={() => setSelectedConversation(conv.id)}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={conv.avatar_url || undefined} />
                            <AvatarFallback>{conv.title?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium truncate">{conv.title || 'Usuario'}</h4>
                              {conv.last_message_at && (
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(conv.last_message_at), {
                                    addSuffix: true,
                                    locale: es,
                                  })}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              {conv.last_message || 'Sin mensajes'}
                            </p>
                          </div>
                          {conv.unread_count && conv.unread_count > 0 && (
                            <Badge variant="default" className="bg-primary">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Groups List */}
            <TabsContent value="groups" className="flex-1 m-0">
              <ScrollArea className="h-full">
                <div className="p-2">
                  <Button
                    variant="outline"
                    className="w-full mb-4"
                    onClick={() => setShowCreateGroup(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Crear Grupo
                  </Button>
                  
                  {filteredGroups.filter((g) => !g.is_channel).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No estás en ningún grupo</p>
                    </div>
                  ) : (
                    filteredGroups
                      .filter((g) => !g.is_channel)
                      .map((group) => (
                        <motion.div
                          key={group.id}
                          whileHover={{ scale: 1.02 }}
                          className="p-3 rounded-lg cursor-pointer hover:bg-card/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={group.avatar_url || undefined} />
                              <AvatarFallback className="bg-secondary text-secondary-foreground">
                                <Users className="w-6 h-6" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium truncate">{group.name}</h4>
                                {getRoleIcon(group.role || '')}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {group.member_count} miembros
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Channels List */}
            <TabsContent value="channels" className="flex-1 m-0">
              <ScrollArea className="h-full">
                <div className="p-2">
                  <Button
                    variant="outline"
                    className="w-full mb-4"
                    onClick={() => setShowCreateGroup(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Crear Canal
                  </Button>
                  
                  {filteredGroups.filter((g) => g.is_channel).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Hash className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No estás suscrito a ningún canal</p>
                    </div>
                  ) : (
                    filteredGroups
                      .filter((g) => g.is_channel)
                      .map((channel) => (
                        <motion.div
                          key={channel.id}
                          whileHover={{ scale: 1.02 }}
                          className="p-3 rounded-lg cursor-pointer hover:bg-card/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                              <Hash className="w-6 h-6 text-accent" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium truncate">{channel.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {channel.member_count} suscriptores
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="h-16 border-b border-border/50 flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium">Conversación</h3>
                    <p className="text-sm text-muted-foreground">En línea</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <Phone className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Video className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${
                        message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          message.sender_id === user?.id
                            ? 'bg-primary text-primary-foreground rounded-br-none'
                            : 'bg-card rounded-bl-none'
                        }`}
                      >
                        <p>{message.content}</p>
                        <span className="text-xs opacity-70 mt-1 block">
                          {formatDistanceToNow(new Date(message.created_at), {
                            addSuffix: true,
                            locale: es,
                          })}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="h-20 border-t border-border/50 flex items-center gap-4 px-4">
                <Button variant="ghost" size="icon">
                  <Paperclip className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Image className="w-5 h-5" />
                </Button>
                <Input
                  placeholder="Escribe un mensaje..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1"
                />
                <Button variant="ghost" size="icon">
                  <Smile className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Mic className="w-5 h-5" />
                </Button>
                <Button onClick={sendMessage} disabled={!messageInput.trim()}>
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium mb-2">Selecciona una conversación</h3>
                <p>Elige un chat para comenzar a mensajear</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreateGroup && (
          <CreateGroupModal
            onClose={() => setShowCreateGroup(false)}
            onCreate={createGroup}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateGroupModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string, description: string, isChannel: boolean) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isChannel, setIsChannel] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md glass rounded-xl p-6 border border-border/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-orbitron font-bold">
            {isChannel ? 'Crear Canal' : 'Crear Grupo'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={!isChannel ? 'default' : 'outline'}
              onClick={() => setIsChannel(false)}
              className="flex-1"
            >
              <Users className="w-4 h-4 mr-2" />
              Grupo
            </Button>
            <Button
              variant={isChannel ? 'default' : 'outline'}
              onClick={() => setIsChannel(true)}
              className="flex-1"
            >
              <Hash className="w-4 h-4 mr-2" />
              Canal
            </Button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Nombre</label>
            <Input
              placeholder={isChannel ? 'Nombre del canal' : 'Nombre del grupo'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Descripción</label>
            <Input
              placeholder="Descripción opcional..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Button
            className="w-full"
            onClick={() => onCreate(name, description, isChannel)}
            disabled={!name.trim()}
          >
            {isChannel ? 'Crear Canal' : 'Crear Grupo'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}