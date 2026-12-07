import { useEffect, useRef, useState } from 'react';
import { Bot, Info, Send, Sparkles, Trash2, User } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const QUICK_PROMPTS = [
  'Build an 8-week career roadmap for me',
  'How can I improve my resume for ATS?',
  'Which skills am I missing for top jobs?',
  'Give me a structured interview preparation plan',
];

const CareerAssistantPage = () => {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    api
      .get('/ai/assistant/history')
      .then((res) => {
        setMessages(res.data.messages || []);
        setAiStatus(res.data.aiStatus);
      })
      .catch(() => toast.error('Failed to load chat history.'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (text) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;

    setInput('');
    const optimistic = { _id: `temp-${Date.now()}`, role: 'user', content, createdAt: new Date() };
    setMessages((prev) => [...prev, optimistic]);
    setSending(true);

    try {
      const { data } = await api.post('/ai/assistant/chat', { message: content });
      setMessages((prev) => [
        ...prev.filter((m) => m._id !== optimistic._id),
        data.userMessage,
        data.assistantMessage,
      ]);
      setAiStatus(data.aiStatus);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reach AI Assistant.');
      setMessages((prev) => prev.filter((m) => m._id !== optimistic._id));
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    try {
      await api.delete('/ai/assistant/history');
      setMessages([]);
      toast.success('Chat history cleared.');
    } catch {
      toast.error('Failed to clear chat.');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-5xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-[#635BFF]" />
            AI Career Assistant
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Personalized career roadmaps, skill advice, resume optimization, and job preparation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {aiStatus && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
              <Info className="w-3.5 h-3.5" />
              {aiStatus.configured ? `Live ${aiStatus.provider.toUpperCase()}` : 'Smart Demo Mode'}
            </span>
          )}
          {messages.length > 0 && (
            <button onClick={handleClear} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 saas-card p-4 sm:p-6 overflow-y-auto space-y-4">
        {loading ? (
          <p className="text-sm text-slate-400 text-center py-10">Loading conversation...</p>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 space-y-4 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              How can I help accelerate your career today?
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ask about career roadmaps, skill gaps, resume bullet points, or technical interview preparation.
            </p>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className={`flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-[#635BFF] text-white rounded-br-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-[#101828] dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {sending && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#635BFF] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#635BFF] animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 rounded-full bg-[#635BFF] animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendMessage(qp)}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#635BFF] text-slate-600 dark:text-slate-300 transition-colors"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask CareerAI anything about skills, roadmaps, resumes, or interviews..."
          className="input-field flex-1"
        />
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary shrink-0">
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};

export default CareerAssistantPage;
