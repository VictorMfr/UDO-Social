import api from '@/lib/axios';
import { Conversation, Message } from '../chat.types';

export interface CreateConversationRequest {
  receiver_user_id: number;
  initial_message: string;
  client_message_id?: string;
}

export interface CreateConversationResponse {
  conversationId?: number;
  conversation_id?: number;
  message?: Message;
  id?: number;
  date?: string;
}

export interface SendMessageRequest {
  conversation_id: number;
  content: string;
  client_message_id?: string;
}

export const messagingApi = {
  async getConversations(): Promise<Conversation[]> {
    const res = await api.get<Conversation[] | { items: Conversation[] }>('/conversations');
    return Array.isArray(res.data) ? res.data : res.data.items;
  },

  async getMessages(conversationId: number): Promise<Message[]> {
    const res = await api.get<Message[] | { items: Message[] }>(`/messages?idConv=${conversationId}`);
    return Array.isArray(res.data) ? res.data : res.data.items;
  },

  async createConversation(payload: CreateConversationRequest): Promise<CreateConversationResponse> {
    const res = await api.post<CreateConversationResponse>('/conversations', payload);
    return res.data;
  },

  async sendMessage(payload: SendMessageRequest) {
    const res = await api.post('/messages', payload);
    return res.data;
  },
};
