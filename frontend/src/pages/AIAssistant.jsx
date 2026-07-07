import { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { Spinner } from '../components/UI';
import api from '../utils/api';
import ReactMarkdown from 'react-markdown';
import { FiSend, FiMic, FiTrash2 } from 'react-icons/fi';

const QUICK_QUESTIONS = [
  'What is PM-KISAN scheme?',
  'How to apply for Ayushman Bharat card?',
  'Documents needed for passport',
  'What is MGNREGA?',
  'How to file RTI?',
  'Atal Pension Yojana benefits',
  'PM Mudra loan eligibility',
  'Beti Bachao Beti Padhao scheme'
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'model', content: '🙏 Namaste! I am Smart Bharat AI Assistant.\n\nI can help you with:\n- **Government Schemes** (PM-KISAN, Ayushman Bharat, etc.)\n- **Required Documents** for any service\n- **Application Procedures**\n- **Citizen Rights & RTI**\n- **Digital Services** (DigiLocker, UMANG)\n- **Tax, Pension, Scholarships** and more\n\nHow can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role === 'model' ? 'model' : 'user', content: m.content }));
      const { data } = await api.post('/ai/chat', { message: msg, history });
      setMessages(prev => [...prev, { role: 'model', content: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: '❌ Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => { setInput(e.results[0][0].transcript); };
    recognition.start();
  };

  return (
    <Layout showFooter={false}>
      <div className="max-w-4xl mx-auto px-4 py-6 h-[calc(100vh-4rem)] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-xl">🤖</div>
            <div>
              <h1 className="font-bold text-gray-800 dark:text-gray-100">AI Civic Assistant</h1>
              <p className="text-xs text-green-500 flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block" /> Powered by Google Gemini</p>
            </div>
          </div>
          <button onClick={() => setMessages([{ role: 'model', content: '🙏 Chat cleared! How can I help you?' }])} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
            <FiTrash2 size={16} />
          </button>
        </div>

        {/* Quick questions */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {QUICK_QUESTIONS.map(q => (
            <button key={q} onClick={() => sendMessage(q)} className="flex-shrink-0 text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 px-3 py-1.5 rounded-full hover:bg-primary-100 transition-colors">
              {q}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">🤖</div>
              )}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm shadow-sm'}`}>
                {msg.role === 'model' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-sm mr-2">🤖</div>
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-2 shadow-sm">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask about government schemes, documents, services..."
            className="flex-1 bg-transparent outline-none text-sm text-gray-800 dark:text-gray-200 px-2"
          />
          <button onClick={startVoice} className={`p-2 rounded-xl transition-colors ${listening ? 'bg-red-100 text-red-600 animate-pulse' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            <FiMic size={18} />
          </button>
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading} className="btn-primary px-4 py-2 rounded-xl flex items-center gap-2 text-sm disabled:opacity-50">
            {loading ? <Spinner size="sm" /> : <FiSend size={16} />}
          </button>
        </div>
      </div>
    </Layout>
  );
}
