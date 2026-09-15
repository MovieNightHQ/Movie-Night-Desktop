"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  askAI,
  clearConversation,
  getQuickSuggestions,
} from "@/lib/NightGuide";
import { Message } from "@/constant/types";
import { MessageParser } from "@/components/chat/MessageParser";
import { FaPaperPlane, FaRotateLeft } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export default function NightGuidePage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "👋 Hello! I'm **NightGuide AI**. What kind of movie or TV show are you in the mood for tonight?",
      timestamp: new Date(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = getQuickSuggestions();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e?: React.FormEvent, suggestionText?: string) {
    if (e) e.preventDefault();

    const textToSend = suggestionText || message.trim();
    if (!textToSend || loading) return;

    const userMessage: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
    setLoading(true);

    try {
      const aiResult = await askAI(textToSend);
      const responseText = typeof aiResult === "string" ? aiResult : aiResult.text;

      const assistantMessage: Message = {
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Night Guide error:", error);

      const errorMessage: Message = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleClearChat = () => {
    clearConversation();
    setMessages([
      {
        role: "assistant",
        content:
          "👋 Hello! I'm **NightGuide AI**. What kind of movie or TV show are you in the mood for tonight?",
        timestamp: new Date(),
      },
    ]);
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSubmit(undefined, suggestion);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#050507] text-white selection:bg-red-600/30 overflow-hidden relative">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-900/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Minimal Header */}
      <header className="px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-red-500/30 bg-black flex items-center justify-center shadow-[0_0_12px_rgba(220,38,38,0.25)]">
            <Image
              src="/NightGuide.png"
              alt="NightGuide Logo"
              fill
              className="object-cover"
              sizes="32px"
            />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-wider text-white flex items-center gap-1.5 leading-none">
              NightGuide
              <span className="text-[10px] font-black uppercase tracking-widest text-red-500 bg-red-950/60 border border-red-800/40 px-1.5 py-0.5 rounded-md">
                AI
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Gemini AI
          </span>
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-all"
              title="Reset Chat"
            >
              <FaRotateLeft size={13} />
            </button>
          )}
        </div>
      </header>

      {/* Main Chat Scroll Container */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 custom-scrollbar relative z-10 min-h-0">
        <div className="max-w-2xl mx-auto flex flex-col gap-6 py-6">
          {/* Welcome Screen (Only show when single initial message) */}
          {messages.length === 1 && (
            <div className="flex flex-col items-center text-center my-6 animate-in fade-in duration-500">
              <div className="w-16 h-16 rounded-2xl border border-red-500/30 bg-neutral-950 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(220,38,38,0.2)]">
                <IoSparkles className="text-red-500 text-2xl" />
              </div>
              <h2
                className="text-3xl font-black tracking-wide text-white uppercase mb-2"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                What to watch tonight?
              </h2>
              <p className="text-xs text-neutral-400 max-w-sm mb-8 leading-relaxed font-medium">
                Ask NightGuide for tailored movie suggestions, hidden gems, actor filmographies, or plot breakdowns.
              </p>

              {/* Minimal Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-left text-xs text-neutral-300 hover:text-white bg-neutral-900/40 hover:bg-neutral-900 border border-white/5 hover:border-red-500/30 rounded-xl p-3.5 transition-all duration-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages Flow */}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex w-full animate-in fade-in duration-300 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`flex gap-3 max-w-[90%] sm:max-w-xl ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg border border-red-500/20 bg-black flex items-center justify-center shrink-0 mt-0.5 relative overflow-hidden">
                    <Image
                      src="/NightGuide.png"
                      alt="AI"
                      fill
                      className="object-cover"
                      sizes="28px"
                    />
                  </div>
                )}
                <div
                  className={`text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-neutral-900 border border-neutral-800 text-white rounded-2xl px-4.5 py-3"
                      : "bg-neutral-950/60 border border-white/5 text-neutral-200 rounded-2xl p-4.5"
                  }`}
                >
                  <MessageParser content={msg.content} />
                </div>
              </div>
            </div>
          ))}

          {/* Loading Animation */}
          {loading && (
            <div className="flex gap-3 justify-start items-center text-xs text-neutral-500 font-medium">
              <div className="w-7 h-7 rounded-lg border border-red-500/20 bg-black flex items-center justify-center shrink-0 relative overflow-hidden">
                <Image
                  src="/NightGuide.png"
                  alt="AI"
                  fill
                  className="object-cover grayscale"
                  sizes="28px"
                />
              </div>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                Searching film database...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Minimalist Bottom Floating Input Bar */}
      <footer className="p-4 border-t border-white/5 bg-[#050507] shrink-0 relative z-10">
        <div className="max-w-2xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="flex items-center bg-neutral-900/80 border border-neutral-800 focus-within:border-red-500/40 rounded-xl px-3 py-1.5 transition-all shadow-lg"
          >
            <textarea
              ref={inputRef}
              rows={1}
              placeholder="Ask NightGuide anything about movies or TV shows..."
              className="flex-1 bg-transparent text-white placeholder:text-neutral-500 text-xs sm:text-sm outline-none resize-none py-2 px-2 max-h-32 min-h-[38px] custom-scrollbar"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={handleKeyPress}
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all disabled:opacity-20 disabled:bg-neutral-800 disabled:text-neutral-500 shrink-0 ml-1 active:scale-95"
              aria-label="Send"
            >
              <FaPaperPlane size={12} />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}


