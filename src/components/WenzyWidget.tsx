import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, RotateCcw, Globe } from 'lucide-react';
import {
  buildSiteKnowledge,
  extractCurrentPageContext,
  searchWenzyLocally,
  type SiteArticle,
} from '../utils/wenzyKnowledge';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: 'gemini' | 'local';
}

interface WenzyWidgetProps {
  currentPath: string;
  articles?: SiteArticle[];
}

const QUICK_PROMPTS_BY_PATH: Record<string, string[]> = {
  '/dev-lab': [
    'What can I do in Dev Lab?',
    'Which LLM is ranked #1 right now?',
    'Summarize the latest AI updates',
  ],
  '/model-rankings': [
    'Which LLM is ranked #1?',
    'What are the top open-weights models?',
    'Compare top image or video models',
  ],
  '/models-hub': [
    'Which frontier models are listed here?',
    'Tell me about Kimi-K3 or Laguna-S-2.1',
    'What else is on WenzdayLab?',
  ],
  '/trending': [
    'What AI topics are trending?',
    'Summarize the latest AI news',
    'Which AI labs are featured?',
  ],
};

const DEFAULT_PROMPTS = [
  'What is WenzdayLab?',
  'Which LLM is ranked #1?',
  'Summarize the latest AI updates',
];

function renderFormattedText(text: string): React.ReactNode {
  return text.split('\n').map((line, lineIdx) => {
    // Process markdown links [label](url) and bold **text**
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const segments: React.ReactNode[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(line)) !== null) {
      if (match.index > lastIdx) {
        segments.push(renderBoldSegments(line.slice(lastIdx, match.index), `${lineIdx}-${lastIdx}`));
      }
      const label = match[1];
      const href = match[2];
      const isExternal = href.startsWith('http');
      segments.push(
        <a
          key={`link-${lineIdx}-${match.index}`}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-2 transition-colors inline-flex items-center gap-0.5"
        >
          {label}
          {isExternal && <span className="text-[10px] ml-0.5">↗</span>}
        </a>
      );
      lastIdx = match.index + match[0].length;
    }

    if (lastIdx < line.length) {
      segments.push(renderBoldSegments(line.slice(lastIdx), `${lineIdx}-${lastIdx}`));
    }

    return (
      <span key={lineIdx} className="block min-h-[1.1em]">
        {segments.length > 0 ? segments : <br />}
      </span>
    );
  });
}

function renderBoldSegments(text: string, keyPrefix: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>;
  });
}

export const WenzyWidget: React.FC<WenzyWidgetProps> = ({
  currentPath,
  articles = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm **Wenzy**, your on-page AI companion.\n\n⚡ **Option A: Smart On-Page Reader** is active (100% free, zero cost, no API key needed).\n\nAsk me about top AI rankings, latest updates from DeepMind or OpenAI, Dev Lab, or anything on this page!",
      mode: 'local',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const knowledgeChunks = useMemo(
    () => buildSiteKnowledge(articles),
    [articles]
  );

  const quickPrompts = useMemo(
    () => QUICK_PROMPTS_BY_PATH[currentPath] || DEFAULT_PROMPTS,
    [currentPath]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: "Chat cleared! Ask **Wenzy** anything about WenzdayLab or the page you're viewing.",
        mode: 'local',
      },
    ]);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const pageContext = extractCurrentPageContext();

    // Option A: Smart On-Page Reader (Built-in, Zero Cost, Zero API Key)
    // Runs with smooth natural response micro-latency (240ms)
    setTimeout(() => {
      const localReply = searchWenzyLocally(trimmed, pageContext, knowledgeChunks, currentPath);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: localReply,
          mode: 'local',
        },
      ]);
      setIsLoading(false);
    }, 240);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{
              backgroundColor: 'rgba(10, 14, 24, 0.92)',
              borderColor: 'var(--theme-border-glow, rgba(255, 122, 0, 0.45))',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.65), 0 0 32px var(--theme-accent-glow, rgba(255, 122, 0, 0.2))',
            }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[500px] max-h-[75vh] rounded-2xl border backdrop-blur-xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div
              style={{
                borderBottomColor: 'var(--theme-border-rule, rgba(255, 122, 0, 0.22))',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
              }}
              className="px-4 py-3 border-b flex items-center justify-between shrink-0"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  style={{
                    background: 'var(--theme-gradient-accent, linear-gradient(135deg, #ffd080, #ff7a00))',
                    boxShadow: '0 0 14px var(--theme-accent-glow, rgba(255, 122, 0, 0.4))',
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-950 shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-100 tracking-tight">
                      Wenzy
                    </span>
                    <span
                      style={{
                        borderColor: 'var(--theme-border-rule, rgba(255, 122, 0, 0.35))',
                        color: 'var(--theme-accent-bright, #ffa333)',
                      }}
                      className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border bg-white/5 flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Option A • Smart Reader
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate mt-0.5">
                    <Globe className="w-3 h-3 shrink-0 text-amber-400" />
                    <span className="truncate font-mono">Reading: {currentPath || '/'}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-emerald-400 font-semibold text-[10px]">$0 Cost</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear conversation"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Wenzy"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    style={
                      msg.role === 'user'
                        ? {
                            background: 'var(--theme-accent-dark, #cc5a00)',
                            borderColor: 'var(--theme-accent, #ff7a00)',
                          }
                        : undefined
                    }
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed text-[13px] ${
                      msg.role === 'user'
                        ? 'text-white border rounded-br-sm'
                        : 'bg-white/[0.06] border border-white/10 text-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {renderFormattedText(msg.text)}
                  </div>
                </div>
              ))}

              {messages.length <= 1 && !isLoading && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      style={{
                        borderColor: 'var(--theme-border-rule, rgba(255, 122, 0, 0.25))',
                      }}
                      className="text-left text-xs px-2.5 py-1.5 rounded-xl border bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.06] border border-white/10 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              style={{
                borderTopColor: 'var(--theme-border-rule, rgba(255, 122, 0, 0.22))',
              }}
              className="p-3 border-t bg-black/30 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Wenzy about this site..."
                className="flex-1 bg-white/[0.06] border border-white/10 focus:border-white/30 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                style={{
                  background: 'var(--theme-gradient-accent, linear-gradient(135deg, #ffd080, #ff7a00))',
                }}
                className="p-2.5 rounded-xl text-slate-950 font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Muse / Dot Style Orb Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          background: 'rgba(10, 14, 24, 0.88)',
          borderColor: 'var(--theme-border-glow, rgba(255, 122, 0, 0.5))',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.55), 0 0 22px var(--theme-accent-glow, rgba(255, 122, 0, 0.35))',
        }}
        className="group flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-full border backdrop-blur-xl text-slate-100 cursor-pointer"
        aria-label={isOpen ? 'Close Wenzy chatbot' : 'Open Wenzy chatbot'}
      >
        <span
          style={{
            background: 'var(--theme-gradient-accent, linear-gradient(135deg, #ffd080, #ff7a00))',
          }}
          className="relative w-8 h-8 rounded-full flex items-center justify-center text-slate-950 shrink-0"
        >
          {isOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {!isOpen && (
            <span
              style={{ backgroundColor: 'var(--theme-accent-bright, #ffa333)' }}
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full animate-ping opacity-75"
            />
          )}
        </span>
        <span className="text-xs font-semibold tracking-wide pr-0.5">
          {isOpen ? 'Close' : 'Ask Wenzy'}
        </span>
      </motion.button>
    </div>
  );
};
