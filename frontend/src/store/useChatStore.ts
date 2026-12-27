import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Message } from "@/constant/types";
import type { ChatContent } from "@/services/nightGuideService";

export type NightGuideMode = "movienight" | "custom";

interface ChatState {
  messages: Message[];
  conversationHistory: ChatContent[];
  aiMode: NightGuideMode;
  customApiKey: string;
  personalPrompt: string;
  addMessage: (message: Message) => void;
  setHistory: (history: ChatContent[]) => void;
  setAiMode: (mode: NightGuideMode) => void;
  setCustomApiKey: (key: string) => void;
  setPersonalPrompt: (prompt: string) => void;
  clearChat: () => void;
}

const DEFAULT_WELCOME: Message = {
  role: "assistant",
  content:
    "👋 Hello! I'm NightGuide. What kind of movies or shows are you looking for?",
  timestamp: new Date(),
};

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [DEFAULT_WELCOME],
      conversationHistory: [],
      aiMode: "movienight",
      customApiKey: "",
      personalPrompt: "",
      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),
      setHistory: (history) => set({ conversationHistory: history }),
      setAiMode: (aiMode) => set({ aiMode }),
      setCustomApiKey: (customApiKey) => set({ customApiKey }),
      setPersonalPrompt: (personalPrompt) => set({ personalPrompt }),
      clearChat: () =>
        set({
          messages: [{ ...DEFAULT_WELCOME, timestamp: new Date() }],
          conversationHistory: [],
        }),
    }),
    {
      name: "movie-night-chat-store",
    },
  ),
);
