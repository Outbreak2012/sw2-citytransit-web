import { analyticsClient } from '@/lib/axios';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatRequest {
  message: string;
  conversation_history?: ChatMessage[];
}

export interface ChatResponse {
  message: string;
  suggestions: string[];
  related_topics: string[];
  timestamp: string;
}

export interface ChatSuggestions {
  greeting: string;
  suggestions: string[];
  categories: Array<{
    id: string;
    name: string;
    icon: string;
  }>;
}

export interface ChatTopic {
  id: string;
  keywords: string[];
  preview: string;
}

class ChatbotService {
  private baseUrl = '/api/v1/chatbot';

  /**
   * Enviar un mensaje al chatbot y obtener respuesta
   */
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    const response = await analyticsClient.post(`${this.baseUrl}/chat`, request);
    return response.data;
  }

  /**
   * Obtener sugerencias iniciales
   */
  async getSuggestions(): Promise<ChatSuggestions> {
    const response = await analyticsClient.get(`${this.baseUrl}/suggestions`);
    return response.data;
  }

  /**
   * Obtener temas disponibles
   */
  async getTopics(): Promise<{ topics: ChatTopic[] }> {
    const response = await analyticsClient.get(`${this.baseUrl}/topics`);
    return response.data;
  }
}

export const chatbotService = new ChatbotService();
