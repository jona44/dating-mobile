import api from './api';

export interface Profile {
    id: string;
    display_name: string;
    profile_picture_url: string;
    is_online: boolean;
    last_seen: string;
}

export interface Message {
    id: string;
    sender: {
        id: string;
        display_name: string;
        profile_picture_url: string;
    };
    body: string;
    created_at: string;
    is_read: boolean;
}

export interface Conversation {
    id: string;
    other_participant: Profile;
    last_message?: {
        body: string;
        created_at: string;
    };
    unread_count: number;
}

export const messageService = {
    getConversations: async () => {
        const response = await api.get('conversations/');
        const data = response.data;
        return Array.isArray(data) ? data : data.results || [];
    },

    getConversation: async (conversationId: string) => {
        const response = await api.get(`conversations/${conversationId}/`);
        return response.data;
    },

    getMessages: async (conversationId: string) => {
        const response = await api.get('messages/', {
            params: { conversation_id: conversationId }
        });
        const data = response.data;
        return Array.isArray(data) ? data : data.results || [];
    },

    sendMessage: async (conversationId: string, body: string) => {
        const response = await api.post('messages/', {
            conversation: conversationId,
            body: body
        });
        return response.data;
    }
};
