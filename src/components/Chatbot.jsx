import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Trash2, Loader2, Bot, User } from 'lucide-react';

async function queryAI(messagesArray) {
  try {
    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_AI_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          messages: messagesArray,
          model: "meta-llama/Llama-3.2-1B-Instruct:novita",
          max_tokens: 150,
        }),
      }
    );
    
    if (!response.ok) {
      // Capture the exact error from the API for debugging
      const errorText = await response.text();
      console.error(`AI API Error (${response.status}):`, errorText);
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Fetch implementation error:", error);
    throw error;
  }
}

export function Chatbot({ issData, speed, nearestPlace, topNews }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chatHistory');
    return saved ? JSON.parse(saved) : [{
      role: 'assistant',
      content: 'Hello! I am your Mission Control Assistant. I can answer questions about the ISS current location, speed, and latest breaking news shown on your dashboard.'
    }];
  });

  const messagesEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: 'Chat history cleared. How can I help you today?'
    }]);
  };

  const getSystemPrompt = () => {
    const newsContext = topNews.map((n, i) => `${i + 1}. ${n.title} (Source: ${n.source})`).join('\n');
    return `You are an assistant for this dashboard. You can ONLY answer questions using the provided dashboard data. Do not use outside knowledge. If asked something outside this data, politely decline.
    
DASHBOARD DATA:
ISS Location: Latitude ${issData.lat.toFixed(4)}, Longitude ${issData.lng.toFixed(4)}
Nearest Place on Earth: ${nearestPlace}
ISS Speed: ${speed ? Math.round(speed) : 0} km/h

TOP NEWS HEADLINES:
${newsContext || 'No news currently available.'}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', content: userMsg }];
    
    // Keep last 30 messages limit (15 pairs approx)
    if (newMessages.length > 30) {
      newMessages.splice(1, newMessages.length - 30); // keep first greeting if possible or just slice
    }
    
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiToken = import.meta.env.VITE_AI_TOKEN;
      if (!apiToken) {
        throw new Error("Missing AI Token in .env");
      }

      // Format messages for the API (including system prompt)
      const payloadMessages = [
        { role: 'system', content: getSystemPrompt() },
        ...newMessages.map(m => ({ role: m.role, content: m.content }))
      ];

      const data = await queryAI(payloadMessages);
      
      const botResponse = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: botResponse }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message}. Please try again later.` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110 z-50 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[380px] h-[550px] bg-[var(--color-card)] rounded-2xl shadow-2xl border border-[var(--color-card-border)] flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
          {/* Header */}
          <div className="bg-teal-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6" />
              <h3 className="font-bold text-lg">AI Assistant</h3>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={clearChat} className="text-xs font-semibold uppercase tracking-wider hover:text-teal-200 transition-colors mr-2">
                Clear
              </button>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-teal-700 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg-color)] scrollbar-thin">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100 rounded-tr-sm' : 'bg-[var(--color-card)] text-black dark:text-white border border-[var(--color-card-border)] rounded-tl-sm shadow-sm'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3 rounded-2xl bg-[var(--color-card)] text-black/60 dark:text-gray-400 text-sm italic border border-[var(--color-card-border)] rounded-tl-sm flex items-center gap-2">
                  Assistant is typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSubmit} className="p-3 bg-[var(--color-card)] border-t border-[var(--color-card-border)] flex gap-2 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask from dashboard data only"
              className="flex-1 bg-gray-50 dark:bg-gray-800 border border-[var(--color-card-border)] rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm text-black dark:text-white"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white w-10 h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0 shadow-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 -ml-0.5" />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
