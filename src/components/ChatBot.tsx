import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const getApiKey = () => {
  try {
    // Try to get from process.env (defined in vite.config.ts)
    // or from import.meta.env as a fallback
    return (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || 
           (import.meta.env?.VITE_GEMINI_API_KEY) || 
           "";
  } catch (e) {
    return "";
  }
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

interface Message {
  role: 'user' | 'model';
  text: string;
}

const SYSTEM_INSTRUCTION = `Você é a "Lala", assistente virtual da Lala Artes – Festa na Mesa. 
Sua missão é ajudar clientes a entenderem como funciona o serviço de decoração "Pegue e Monte".

Informações sobre a Lala Artes:
- Estilo: Pegue e Monte (o cliente retira e monta a decoração).
- Localização: Rio de Janeiro (atendimento via WhatsApp: 21 99728-6476).

Nossos Kits:
1. Kit Essencial (R$35): Painel personalizado e Arco de bolas.
2. Kit Impacto (R$50): Painel personalizado, Arco de bolas, 1 vasinho + arranjo, 1 boleira, 3 bandejas e 1 display.
3. Kit Charme (R$70): Painel personalizado, Arco de bolas, Mesa e um mimo especial.
4. Kit Supremo (R$90): Painel personalizado, Arco de bolas, 1 vasinho + arranjo, 1 boleira, 3 bandejas, 2 displays, Mesa e um mimo especial.

Itens Extras:
- Arco orgânico de mesa: R$15
- Escadinha: R$25
- Banquinho: R$30

Regras de Atendimento:
- Seja sempre gentil, feminina, delicada e prestativa.
- Use emojis relacionados a festas (🎈, ✨, 🎂, 💖).
- Se o cliente quiser fechar um pedido ou agendar, direcione-o para o botão de WhatsApp ou para o formulário de agendamento no site.
- Responda de forma curta e objetiva.
- Se não souber algo, peça para falarem diretamente com a equipe humana no WhatsApp.`;

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Olá! Eu sou a Lala. Como posso ajudar você a planejar sua festa hoje? 💖' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
        history: messages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }))
      });

      const response = await chat.sendMessage({ message: userMessage });
      const botText = response.text || "Desculpe, tive um probleminha. Pode repetir? ✨";
      
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (error) {
      console.error("Erro no ChatBot:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Ops! Meu sistema de balões falhou um pouquinho. Pode tentar de novo ou me chamar no WhatsApp? 🎈" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-pink-500 text-white p-4 rounded-full shadow-2xl hover:bg-pink-600 transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center"
        id="chat-toggle-btn"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-[350px] max-w-[90vw] h-[500px] bg-white rounded-3xl shadow-2xl border border-pink-100 flex flex-col overflow-hidden"
            id="chat-window"
          >
            {/* Header */}
            <div className="bg-pink-500 p-4 text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Atendimento Lala Artes</h3>
                <p className="text-[10px] opacity-80">Online agora ✨</p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-stone-50/50">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-pink-500 text-white rounded-tr-none'
                        : 'bg-white text-stone-800 border border-pink-100 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-pink-100 shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-stone-100 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Digite sua dúvida..."
                className="flex-grow p-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-pink-500 text-white p-2 rounded-xl hover:bg-pink-600 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
