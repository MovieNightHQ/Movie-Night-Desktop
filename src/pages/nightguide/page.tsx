import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { FaPaperPlane, FaRotateLeft } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";
import { MessageParser } from "@/components/chat/MessageParser";
import AppImage from "@/components/ui/AppImage";
import { useNightGuideChat } from "@/hooks/useNightGuideChat";

export default function NightGuidePage() {
  const {
    message,
    setMessage,
    messages,
    loading,
    suggestions,
    sendMessage,
    resetChat,
  } = useNightGuideChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e?: FormEvent, suggestionText?: string) => {
    e?.preventDefault();
    const sent = await sendMessage(suggestionText);
    if (sent && inputRef.current) {
      inputRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full min-h-screen bg-black text-white">
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-neutral-950/70 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-600/40 flex items-center justify-center overflow-hidden">
            <AppImage
              src="/NightGuide.png"
              alt="NightGuide AI"
              width={40}
              height={40}
              className="object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider uppercase flex items-center gap-2">
              NightGuide AI <IoSparkles className="text-red-500" size={16} />
            </h1>
            <p className="text-xs text-neutral-400">
              Your personal cinema recommendation assistant
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetChat}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white transition-colors"
        >
          <FaRotateLeft size={12} />
          <span>New Chat</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 max-w-4xl w-full mx-auto space-y-6">
        {messages.map((msg, i) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={i}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  isUser
                    ? "bg-red-600 text-white rounded-br-sm"
                    : "bg-neutral-900/80 border border-neutral-800 text-neutral-200 rounded-bl-sm w-full"
                }`}
              >
                {isUser ? (
                  <p className="text-sm md:text-base whitespace-pre-wrap">
                    {msg.content}
                  </p>
                ) : (
                  <MessageParser content={msg.content} />
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl px-4 py-3 flex items-center gap-2 text-xs text-neutral-400">
              <div className="w-2 h-2 rounded-full bg-red-600 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-red-600 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 rounded-full bg-red-600 animate-bounce [animation-delay:-0.3s]" />
              <span className="ml-2">NightGuide is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-white/5 bg-neutral-950/80 backdrop-blur-md px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-3">
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => handleSubmit(undefined, s)}
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs text-neutral-300 hover:text-white transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => handleSubmit(e)}
            className="flex items-end gap-3 bg-neutral-900 border border-neutral-800 focus-within:border-red-600 rounded-2xl p-2 transition-colors"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask NightGuide for movie or TV recommendations..."
              className="flex-1 bg-transparent text-white placeholder-neutral-500 text-sm md:text-base outline-none resize-none px-2 py-1.5"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
              className="p-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors shrink-0"
            >
              <FaPaperPlane size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
