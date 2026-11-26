import React, { createContext, useContext, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

import { Platform } from 'react-native';

interface Message {
    id: string;
    sender: string;
    content: string;
    timestamp: string;
}

import { messageService } from '@/services/messageService';
import Constants from 'expo-constants';

const getWsUrl = (roomId: string, token: string | null) => {
    // 1. Dedicated WS URL if exists and valid
    if (process.env.EXPO_PUBLIC_WS_URL) {
        const wsUrl = process.env.EXPO_PUBLIC_WS_URL.trim();
        if (!wsUrl.includes('10.66.27.209')) {
            return `${wsUrl}/ws/chat/${roomId}/?token=${token}`;
        }
    }

    // 2. Derive from API URL if exists and valid
    if (process.env.EXPO_PUBLIC_API_URL) {
        const envApi = process.env.EXPO_PUBLIC_API_URL.trim();
        if (!envApi.includes('10.66.27.209')) {
            const base = envApi
                .replace(/\/api\/?$/, '')
                .replace(/^https/, 'wss')
                .replace(/^http/, 'ws');
            return `${base}/ws/chat/${roomId}/?token=${token}`;
        }
    }

    // 3. Auto-detect from debugger host (Expo Packager IP)
    const debuggerHost = Constants.expoConfig?.hostUri;
    const host = debuggerHost?.split(':')[0];
    const isIPv4 = host ? /^(\d{1,3}\.){3}\d{1,3}$/.test(host) : false;

    if (isIPv4 && host !== '127.0.0.1') {
        return `ws://${host}:8000/ws/chat/${roomId}/?token=${token}`;
    }

    // 4. Android Emulator
    if (Platform.OS === 'android' && (host === 'localhost' || host === '127.0.0.1')) {
        return `ws://10.0.2.2:8000/ws/chat/${roomId}/?token=${token}`;
    }

    // 5. Fallback: Use current local IP
    return `ws://100.64.51.2:8000/ws/chat/${roomId}/?token=${token}`;
};

// Helper to generate unique message ID
const generateMessageId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

interface ChatContextType {
    messages: Message[];
    activeConversation: any | null;
    isConnected: boolean;
    sendMessage: (content: string, roomId: string) => void;
    connectToRoom: (roomId: string) => void;
    disconnect: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [activeConversation, setActiveConversation] = useState<any | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const { token } = useAuth();
    const socketRef = useRef<WebSocket | null>(null);

    const connectToRoom = async (roomId: string) => {
        // Clear previous state
        setMessages([]);
        setActiveConversation(null);

        try {
            // Fetch conversation details and messages in parallel
            const [conv, history] = await Promise.all([
                messageService.getConversation(roomId),
                messageService.getMessages(roomId)
            ]);

            setActiveConversation(conv);

            const normalizedHistory: Message[] = history.map((m: any) => ({
                id: m.id,
                sender: String(m.sender?.id || m.sender_id || ''),
                content: typeof m.body === 'string' ? m.body : (typeof m.message === 'string' ? m.message : ''),
                timestamp: m.created_at || m.timestamp
            })).reverse();

            setMessages(normalizedHistory);
        } catch (err) {
            console.error('Failed to load chat data:', err);
        }

        if (socketRef.current) {
            socketRef.current.close();
        }

        const wsUrl = getWsUrl(roomId, token);
        console.log('Connecting to WS:', wsUrl);

        try {
            socketRef.current = new WebSocket(wsUrl);

            socketRef.current.onopen = () => {
                console.log('Connected to chat room:', roomId);
                setIsConnected(true);
            };

            socketRef.current.onmessage = (e) => {
                console.log('Chat message received:', e.data);
                try {
                    const data = JSON.parse(e.data);
                    if (data.type === 'chat_message') {
                        const normalizedMessage: Message = {
                            id: data.id || generateMessageId(),
                            sender: String(data.sender_id || data.sender || ''),
                            content: typeof data.message === 'string' ? data.message : '',
                            timestamp: data.timestamp || new Date().toISOString()
                        };
                        setMessages(prev => {
                            if (prev.some(m => m.id === normalizedMessage.id)) return prev;
                            return [normalizedMessage, ...prev];
                        });
                    } else if (data.type === 'status') {
                        // Handle presence updates
                        setActiveConversation((prev: any) => {
                            if (prev && prev.other_participant && prev.other_participant.id === data.user) {
                                return {
                                    ...prev,
                                    other_participant: {
                                        ...prev.other_participant,
                                        is_online: data.status === 'online',
                                        last_seen: data.status === 'online' ? new Date().toISOString() : prev.other_participant.last_seen
                                    }
                                };
                            }
                            return prev;
                        });
                    }
                } catch (err) {
                    console.error('Failed to parse chat message:', err);
                }
            };

            socketRef.current.onclose = (e) => {
                console.log('Chat connection closed', e.code, e.reason);
                setIsConnected(false);
                setTimeout(() => {
                    if (e.code !== 1000) {
                        connectToRoom(roomId);
                    }
                }, 3000);
            };

            socketRef.current.onerror = (e) => {
                console.error('WebSocket error:', e);
            };
        } catch (err) {
            console.error('Failed to create WebSocket:', err);
        }
    };

    // Send message to server
    const sendMessage = (content: string, roomId: string) => {
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            try {
                socketRef.current.send(JSON.stringify({
                    type: 'chat_message',
                    message: content
                }));
            } catch (err) {
                console.error('Failed to send WS message:', err);
            }
        }
    };

    const disconnect = () => {
        if (socketRef.current) {
            socketRef.current.close();
            socketRef.current = null;
        }
    };

    return (
        <ChatContext.Provider value={{ messages, activeConversation, isConnected, sendMessage, connectToRoom, disconnect }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};
