'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, ChevronDown } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface ChatbotProps {
  position?: 'bottom-right' | 'bottom-left';
}

const INITIAL_SUGGESTIONS = [
  '¿Qué es PayTransit?',
  '¿Cómo funciona el Machine Learning?',
  'Explícame el modelo LSTM',
  '¿Cómo analizar sentimientos?',
  'Ver API endpoints'
];

const ANALYTICS_URL = process.env.NEXT_PUBLIC_ANALYTICS_URL || 'http://localhost:8001';

export default function Chatbot({ position = 'bottom-right' }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus en input cuando se abre el chat
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Mensaje de bienvenida al abrir por primera vez
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: `👋 **¡Hola! Soy el asistente de PayTransit**

Estoy aquí para ayudarte a entender nuestra plataforma y los modelos de Machine Learning que utilizamos.

**¿En qué puedo ayudarte?**
• 🏢 Información sobre la empresa
• 🤖 Cómo funcionan los modelos ML
• 📊 Predicción de demanda con LSTM
• 💬 Análisis de sentimientos con BERT
• 👥 Segmentación de usuarios con DBSCAN
• 🔌 Documentación de la API

¡Pregúntame lo que necesites!`,
        timestamp: new Date(),
        suggestions: INITIAL_SUGGESTIONS
      }]);
    }
  }, [isOpen, messages.length]);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setShowSuggestions(false);

    try {
      const response = await fetch(`${ANALYTICS_URL}/api/v1/chatbot/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          conversation_history: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
        suggestions: data.suggestions
      };

      setMessages(prev => [...prev, assistantMessage]);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      
      // Respuesta de fallback si el servicio no está disponible
      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ **Servicio temporalmente no disponible**

El servicio de analytics no está respondiendo en este momento. 

Mientras tanto, aquí tienes información útil:

**PayTransit** es un sistema de pago inteligente para transporte público que utiliza:
- 📈 **LSTM** para predecir demanda
- 💬 **BERT** para análisis de sentimientos  
- 👥 **DBSCAN** para segmentación de usuarios

Puedes revisar la documentación en \`/docs\` cuando el servicio esté disponible.`,
        timestamp: new Date(),
        suggestions: INITIAL_SUGGESTIONS
      };
      setMessages(prev => [...prev, fallbackMessage]);
      setShowSuggestions(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  const formatMessage = (content: string) => {
    // Procesar markdown básico
    return content
      .split('\n')
      .map((line, i) => {
        // Headers
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-bold text-gray-900 dark:text-white mb-1">{line.replace(/\*\*/g, '')}</p>;
        }
        // Bold text inline
        let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Code blocks
        processed = processed.replace(/`([^`]+)`/g, '<code class="bg-gray-100 dark:bg-gray-700 px-1 rounded text-sm">$1</code>');
        // Bullets
        if (line.startsWith('• ') || line.startsWith('- ')) {
          return <p key={i} className="ml-2" dangerouslySetInnerHTML={{ __html: processed }} />;
        }
        // Code block lines
        if (line.startsWith('```')) {
          return null;
        }
        if (line.startsWith('├') || line.startsWith('└') || line.startsWith('│')) {
          return <p key={i} className="font-mono text-xs text-gray-600 dark:text-gray-400 ml-2">{line}</p>;
        }
        return <p key={i} dangerouslySetInnerHTML={{ __html: processed || '&nbsp;' }} />;
      });
  };

  const positionClasses = position === 'bottom-right' 
    ? 'right-4 sm:right-6' 
    : 'left-4 sm:left-6';

  return (
    <>
      {/* Botón flotante para abrir el chat */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-4 sm:bottom-6 ${positionClasses} z-50 
          bg-gradient-to-r from-primary-500 to-primary-600 
          hover:from-primary-600 hover:to-primary-700
          text-white p-3 sm:p-4 rounded-full shadow-lg 
          transition-all duration-300 transform hover:scale-110
          ${isOpen ? 'rotate-0' : 'animate-bounce'}`}
        aria-label={isOpen ? 'Cerrar chat' : 'Abrir chat de ayuda'}
      >
        {isOpen ? (
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        ) : (
          <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
        )}
      </button>

      {/* Ventana del chat */}
      {isOpen && (
        <div 
          className={`fixed bottom-20 sm:bottom-24 ${positionClasses} z-50
            w-[calc(100vw-2rem)] sm:w-96 h-[500px] max-h-[70vh]
            bg-white dark:bg-gray-800 
            rounded-2xl shadow-2xl 
            flex flex-col overflow-hidden
            border border-gray-200 dark:border-gray-700
            animate-in slide-in-from-bottom-5 duration-300`}
        >
          {/* Header del chat */}
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Asistente PayTransit</h3>
                <p className="text-xs text-white/80 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  En línea - Guía de ML
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-yellow-300" />
            </div>
          </div>

          {/* Área de mensajes */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                  ${message.role === 'user' 
                    ? 'bg-primary-100 dark:bg-primary-900' 
                    : 'bg-gradient-to-br from-primary-400 to-primary-600'}`}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>

                {/* Mensaje */}
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm
                  ${message.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-bl-md shadow-sm border border-gray-100 dark:border-gray-700'}`}
                >
                  <div className="space-y-1 leading-relaxed">
                    {formatMessage(message.content)}
                  </div>
                </div>
              </div>
            ))}

            {/* Indicador de carga */}
            {isLoading && (
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}

            {/* Sugerencias */}
            {showSuggestions && messages.length > 0 && messages[messages.length - 1].suggestions && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <ChevronDown className="w-3 h-3" />
                  Sugerencias
                </p>
                <div className="flex flex-wrap gap-2">
                  {messages[messages.length - 1].suggestions?.map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs px-3 py-1.5 rounded-full 
                        bg-primary-50 dark:bg-primary-900/30 
                        text-primary-600 dark:text-primary-300
                        hover:bg-primary-100 dark:hover:bg-primary-900/50
                        transition-colors duration-200
                        border border-primary-200 dark:border-primary-700"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input de mensaje */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Escribe tu pregunta..."
                className="flex-1 px-4 py-2 rounded-full 
                  bg-gray-100 dark:bg-gray-700 
                  text-gray-900 dark:text-white
                  placeholder-gray-500 dark:placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-primary-500
                  text-sm"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage(inputValue)}
                disabled={!inputValue.trim() || isLoading}
                className="p-2 rounded-full bg-primary-500 text-white
                  hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed
                  transition-colors duration-200"
                aria-label="Enviar mensaje"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center">
              Pregunta sobre ML, LSTM, BERT, DBSCAN y más
            </p>
          </div>
        </div>
      )}
    </>
  );
}
