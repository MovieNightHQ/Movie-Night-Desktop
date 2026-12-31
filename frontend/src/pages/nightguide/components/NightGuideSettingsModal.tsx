import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaEye, FaEyeSlash, FaKey, FaXmark } from "react-icons/fa6";
import { IoCloudOutline, IoSparkles } from "react-icons/io5";
import { showToast } from "@/lib/toast";
import { type NightGuideMode, useChatStore } from "@/store/useChatStore";

interface NightGuideSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NightGuideSettingsModal({
  isOpen,
  onClose,
}: NightGuideSettingsModalProps) {
  const aiMode = useChatStore((state) => state.aiMode);
  const customApiKey = useChatStore((state) => state.customApiKey);
  const personalPrompt = useChatStore((state) => state.personalPrompt);
  const setAiMode = useChatStore((state) => state.setAiMode);
  const setCustomApiKey = useChatStore((state) => state.setCustomApiKey);
  const setPersonalPrompt = useChatStore((state) => state.setPersonalPrompt);

  const [modeDraft, setModeDraft] = useState<NightGuideMode>(aiMode);
  const [keyDraft, setKeyDraft] = useState(customApiKey);
  const [promptDraft, setPromptDraft] = useState(personalPrompt);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setModeDraft(aiMode);
    setKeyDraft(customApiKey);
    setPromptDraft(personalPrompt);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, aiMode, customApiKey, personalPrompt, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (modeDraft === "custom" && !keyDraft.trim()) {
      showToast.error("Please enter your Gemini API key or switch to MovieNight AI.");
      return;
    }
    setAiMode(modeDraft);
    setCustomApiKey(keyDraft.trim());
    setPersonalPrompt(promptDraft.trim());
    showToast.success("NightGuide settings saved!");
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl"
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span
              className="w-1 h-7 rounded-full shadow-[0_0_10px_var(--accent-glow)]"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <div>
              <h2 className="text-xl font-bold tracking-wide text-white leading-tight">
                NightGuide Settings
              </h2>
              <p
                className="text-xs sm:text-[13px] text-neutral-400 mt-0.5"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                Choose AI provider and customize your personal taste prompt
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FaXmark size={16} />
          </button>
        </div>

        {/* Body */}
        <div
          className="relative z-10 p-6 space-y-5"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {/* AI Mode Selector */}
          <div className="space-y-2.5">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              AI Provider Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setModeDraft("movienight")}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  modeDraft === "movienight"
                    ? "bg-white/10 text-white"
                    : "border-white/10 bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200"
                }`}
                style={
                  modeDraft === "movienight"
                    ? { borderColor: "var(--accent-color)" }
                    : undefined
                }
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <IoCloudOutline
                    size={16}
                    style={
                      modeDraft === "movienight"
                        ? { color: "var(--accent-color)" }
                        : undefined
                    }
                  />
                  <span>MovieNight AI</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug">
                  Secure built-in AI powered by MovieNight Edge servers.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setModeDraft("custom")}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  modeDraft === "custom"
                    ? "bg-white/10 text-white"
                    : "border-white/10 bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200"
                }`}
                style={
                  modeDraft === "custom"
                    ? { borderColor: "var(--accent-color)" }
                    : undefined
                }
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <FaKey
                    size={13}
                    style={
                      modeDraft === "custom"
                        ? { color: "var(--accent-color)" }
                        : undefined
                    }
                  />
                  <span>My Gemini API Key</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug">
                  Use your own personal Google Gemini key stored locally.
                </p>
              </button>
            </div>
          </div>

          {/* Custom API Key & Personal Prompt (Custom Mode only) */}
          {modeDraft === "custom" && (
            <>
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                  Your Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? "text" : "password"}
                    value={keyDraft}
                    onChange={(e) => setKeyDraft(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    aria-label={showKey ? "Hide API key" : "Show API key"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    {showKey ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                    <IoSparkles
                      size={12}
                      style={{ color: "var(--accent-color)" }}
                    />
                    <span>Personal Prompt (Optional)</span>
                  </label>
                  {promptDraft && (
                    <button
                      type="button"
                      onClick={() => setPromptDraft("")}
                      className="text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={promptDraft}
                  onChange={(e) => setPromptDraft(e.target.value)}
                  placeholder="e.g., I love mind-bending sci-fi and 90s thrillers. Avoid horror or slow-burn documentaries."
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/30 resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div
          className="relative z-10 flex items-center justify-end gap-2.5 px-6 py-4 border-t border-white/10 bg-black/30"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs sm:text-[13px] font-medium text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl px-5 py-2 text-xs sm:text-[13px] font-semibold text-white transition-all hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
