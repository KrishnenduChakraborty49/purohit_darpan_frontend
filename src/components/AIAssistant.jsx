import { useState, useRef, useEffect } from 'react';
import { useAIStore } from '../store/aiStore';
import { useAuthStore } from '../store/authStore';
import {
  X, Send, Sparkles, Loader, ThumbsUp, ThumbsDown,
  RotateCcw, Copy, Check, ArrowUpRight
} from 'lucide-react';
import { DiyaLogo } from './ui/SacredBrand';

const SUGGESTED_QUESTIONS = [
  'What samagri is needed for Ganesh Puja?',
  'Why do we do Kalash Sthapana?',
  'Explain the Gayatri Mantra',
  'What is Brahma Muhurta?',
  'How to perform Achamana?',
];

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-amber-200 font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/** Parses markdown-ish AI response into refined React JSX */
function AIResponseContent({ content }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ') || line.startsWith('## ')) {
          return (
            <h4 key={i} className="text-amber-300 font-semibold text-xs uppercase tracking-[0.1em] mt-3 mb-1 pt-1 border-t border-amber-400/10 first:border-0 first:mt-0">
              {line.replace(/^#{2,3}\s+/, '')}
            </h4>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 text-amber-50/85 ml-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/70 mt-2 flex-shrink-0" />
              <span>{renderInlineBold(line.slice(2))}</span>
            </div>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <p key={i} className="text-amber-50/85 ml-2">
              {renderInlineBold(line)}
            </p>
          );
        }
        if (line.trim() === '') return <div key={i} className="h-0.5" />;
        if (/[\u0900-\u097F\u0980-\u09FF]/.test(line)) {
          return (
            <p key={i} className="font-devanagari text-amber-200 text-[15px] leading-relaxed">
              {renderInlineBold(line)}
            </p>
          );
        }
        return <p key={i} className="text-amber-50/85">{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export default function AIAssistant() {
  const { messages, isOpen, isLoading, closePanel, sendQuestion, clearMessages } = useAIStore();
  const { user } = useAuthStore();
  const [input, setInput] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSend = async (presetText) => {
    const q = (presetText ?? input).trim();
    if (!q || isLoading) return;
    setInput('');
    await sendQuestion(q, user?.userId);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className="fixed inset-0 z-[9990] sm:hidden bg-black/70 backdrop-blur-sm"
        onClick={closePanel}
      />

      {/* Frosted Obsidian Drawer */}
      <div
        className="fixed z-[9991]
                   inset-0 sm:inset-auto sm:bottom-6 sm:right-6
                   sm:w-[430px] sm:h-[620px]
                   flex flex-col
                   bg-obsidian-950/95 backdrop-blur-2xl
                   border border-amber-400/25
                   sm:rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_0_1px_rgba(245,185,66,0.08)]
                   overflow-hidden animate-slide-up"
      >
        {/* Top Accent Line */}
        <div className="h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-amber-400/15 bg-gradient-to-r from-[#1f1006] via-[#170c05] to-[#1d1007]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/25 to-orange-700/30 border border-amber-400/35 flex items-center justify-center shadow-[0_0_18px_rgba(245,158,11,0.2)]">
              <DiyaLogo className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-cinzel text-amber-100 font-semibold text-sm tracking-wider">GURU</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  RAG Ready
                </span>
              </div>
              <p className="text-amber-300/55 text-[11px]">Vedic Ritual &amp; Mantra Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                onClick={clearMessages}
                title="Reset conversation"
                className="p-2 rounded-xl text-amber-300/55 hover:text-amber-200 hover:bg-white/[0.06] transition-colors"
              >
                <RotateCcw size={15} />
              </button>
            )}
            <button
              onClick={closePanel}
              title="Close Guru"
              className="p-2 rounded-xl text-amber-300/55 hover:text-amber-200 hover:bg-white/[0.06] transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-6 px-1">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-center justify-center mb-4 animate-float shadow-[0_0_28px_rgba(245,158,11,0.12)]">
                <Sparkles size={26} className="text-amber-300" />
              </div>
              <p className="font-display text-2xl text-amber-100 font-semibold">Ask Guru anything</p>
              <p className="text-amber-200/50 text-xs mt-1 mb-6 max-w-xs mx-auto leading-relaxed">
                Grounded in authentic Puja Paddhatis, Sanskrit mantras, vidhi steps, and samagri lists.
              </p>

              <div className="space-y-2 text-left">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="group w-full flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-amber-400/12 text-amber-100/75 text-xs hover:bg-amber-500/10 hover:border-amber-400/30 hover:text-amber-100 transition-all duration-150 cursor-pointer"
                  >
                    <span>{q}</span>
                    <ArrowUpRight size={13} className="text-amber-400/40 group-hover:text-amber-300 flex-shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/25 flex-shrink-0 flex items-center justify-center mt-0.5">
                    <DiyaLogo className="w-5 h-5" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-amber-600/30 to-orange-700/25 border border-amber-400/30 text-amber-50 text-[13.5px] rounded-tr-sm'
                      : 'bg-white/[0.035] border border-amber-400/12 rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    msg.content ? (
                      <>
                        <AIResponseContent content={msg.content} />
                        {msg.isStreaming && (
                          <span className="inline-block w-1.5 h-3.5 bg-amber-400 ml-1 rounded-sm animate-pulse align-middle" />
                        )}
                      </>
                    ) : (
                      <div className="flex items-center gap-2 py-1">
                        <Loader size={13} className="text-amber-400 animate-spin" />
                        <span className="text-amber-200/70 text-xs font-medium">Guru is contemplating sacred texts...</span>
                      </div>
                    )
                  ) : (
                    <p className="text-[13.5px] leading-relaxed">{msg.content}</p>
                  )}

                  {msg.role === 'assistant' && !msg.isStreaming && msg.content && (
                    <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-amber-400/10">
                      <button
                        onClick={() => handleCopy(msg.content, i)}
                        title="Copy answer"
                        className="p-1.5 rounded-lg text-amber-300/45 hover:text-amber-200 hover:bg-white/[0.05] transition-colors inline-flex items-center gap-1 text-[10px]"
                      >
                        {copiedIdx === i ? (
                          <>
                            <Check size={12} className="text-emerald-400" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                      <button
                        title="Helpful"
                        className="p-1.5 rounded-lg text-amber-300/45 hover:text-emerald-400 hover:bg-white/[0.05] transition-colors"
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <button
                        title="Needs improvement"
                        className="p-1.5 rounded-lg text-amber-300/45 hover:text-rose-400 hover:bg-white/[0.05] transition-colors"
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
            <div className="flex gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/25 flex-shrink-0 flex items-center justify-center animate-pulse">
                <DiyaLogo className="w-5 h-5" />
              </div>
              <div className="bg-white/[0.035] border border-amber-400/12 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                <Loader size={14} className="text-amber-400 animate-spin" />
                <span className="text-amber-200/60 text-xs">Consulting sacred texts...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="p-3.5 border-t border-amber-400/15 bg-black/40">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about mantras, rituals, samagri..."
              rows={1}
              className="flex-1 bg-white/[0.04] border border-amber-400/20 text-amber-50 placeholder-amber-200/35 rounded-xl px-4 py-2.5 text-sm resize-none outline-none focus:border-amber-400/55 focus:bg-white/[0.06] transition-all max-h-32 overflow-y-auto"
              style={{ minHeight: 44 }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              aria-label="Send question"
              className="p-2.5 rounded-xl btn-sacred disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 h-[44px] w-[44px] flex items-center justify-center"
            >
              <Send size={17} />
            </button>
          </div>
          <p className="text-amber-300/30 text-[10px] text-center mt-2">
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </div>
    </>
  );
}