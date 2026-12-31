import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { FaBan, FaGear, FaPaperPlane, FaRotateLeft } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";
import { MessageParser } from "@/components/chat/MessageParser";
import AppImage from "@/components/ui/AppImage";
import { useNightGuideChat } from "@/hooks/useNightGuideChat";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import NightGuideSettingsModal from "./components/NightGuideSettingsModal";

export default function NightGuidePage() {
  const nightGuideEnabled = useAppConfigStore(
    (state) => state.config.features.nightGuide,
  );

  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    message,
    setMessage,
    messages,
    loading,
    suggestions,
    aiMode,
    personalPrompt,
    sendMessage,
    resetChat,
  } = useNightGuideChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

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
      void handleSubmit();
    }
  };

  if (!nightGuideEnabled) {
    return (
      <div className="flex h-full min-h-[70vh] w-full flex-col items-center justify-center bg-black px-8 text-center text-white">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-neutral-400">
          <FaBan size={24} />
        </div>
        <h1 className="text-3xl font-bold tracking-wide text-white">
          NightGuide AI Disabled
        </h1>
        <p
          className="mt-2 max-w-md text-sm text-neutral-400"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          The AI recommendation assistant is temporarily turned off in remote
          configuration.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-black/80 px-8 md:px-12 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
          <span
            className="w-1 h-9 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 flex items-center justify-center overflow-hidden shrink-0">
            <AppImage
              src="/NightGuide.png"
              alt="NightGuide AI"
              width={40}
              height={40}
              className="object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-wider uppercase flex items-center gap-2 leading-none">
              NightGuide AI
              <IoSparkles style={{ color: "var(--accent-color)" }} size={16} />
            </h1>
            <p
              className="text-xs sm:text-[13px] text-neutral-400 mt-1"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Your personal cinema recommendation assistant
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-2"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs sm:text-[13px] font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer"
          >
            <FaGear
              size={12}
              style={{ color: "var(--accent-color)" }}
            />
            <span>
              {aiMode === "custom" ? "My API Key" : "MovieNight AI"}
              {aiMode === "custom" && personalPrompt ? " • Custom" : ""}
            </span>
          </button>

          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs sm:text-[13px] font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer"
          >
            <FaRotateLeft size={12} />
            <span>New Chat</span>
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-8 md:px-12 py-6 custom-scrollbar">
        <div className="mx-auto w-full max-w-4xl space-y-5">
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={i}
                className={`flex items-start gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5 mt-1">
                    <AppImage
                      src="/NightGuide.png"
                      alt="NightGuide"
                      width={32}
                      height={32}
                      className="object-cover"
                    />
                  </div>
                )}

                <div
                  className={`rounded-2xl px-4 py-3.5 ${
                    isUser
                      ? "max-w-[80%] text-white rounded-br-sm shadow-lg"
                      : "w-full border border-white/10 bg-white/[0.03] text-neutral-200 rounded-bl-sm"
                  }`}
                  style={
                    isUser
                      ? {
                          backgroundColor: "var(--accent-color)",
                          boxShadow: "0 4px 18px var(--accent-glow)",
                        }
                      : undefined
                  }
                >
                  {isUser ? (
                    <p
                      className="text-sm md:text-[15px] leading-relaxed whitespace-pre-wrap"
                      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                    >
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
            <div className="flex items-start gap-3 justify-start">
              <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5 mt-1">
                <AppImage
                  src="/NightGuide.png"
                  alt="NightGuide"
                  width={32}
                  height={32}
                  className="object-cover"
                />
              </div>
              <div
                className="border border-white/10 bg-white/[0.03] rounded-2xl px-4 py-3.5 flex items-center gap-2 text-xs sm:text-sm text-neutral-300"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
                <span
                  className="w-2 h-2 rounded-full animate-bounce [animation-delay:-0.15s]"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
                <span
                  className="w-2 h-2 rounded-full animate-bounce [animation-delay:-0.3s]"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
                <span className="ml-2">NightGuide is thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Composer */}
      <div
        className="border-t border-white/10 bg-black/85 backdrop-blur-xl px-8 md:px-12 py-4"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        <div className="mx-auto w-full max-w-4xl space-y-3">
          {messages.length <= 1 && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => void handleSubmit(undefined, s)}
                  className="px-3.5 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/25 text-xs sm:text-[13px] font-medium text-neutral-300 hover:text-white transition-all cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex items-end gap-3 rounded-2xl border border-white/15 bg-neutral-900/70 p-2 backdrop-blur-xl transition-colors focus-within:border-white/30"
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
              className="flex-1 bg-transparent text-white placeholder-neutral-500 text-sm md:text-[15px] leading-relaxed outline-none resize-none px-2.5 py-1.5"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
              className="p-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all hover:opacity-90 shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              <FaPaperPlane size={14} />
            </button>
          </form>
        </div>
      </div>

      <NightGuideSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
