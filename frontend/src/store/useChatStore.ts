import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Message } from "@/constant/types";
import type { ChatContent } from "@/services/nightGuideService";

interface ChatState {
  messages: Message[];
  conversationHistory: ChatContent[];
  addMessage: (message: Message) => void;
  setHistory: (history: ChatContent[]) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [
        {
          role: "assistant",
          content:
            "👋 Hello! I'm NightGuide. What kind of movies or shows are you looking for?",
          timestamp: new Date(),
        },
      ],
      conversationHistory: [],
      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),
      setHistory: (history) => set({ conversationHistory: history }),
      clearChat: () =>
        set({
          messages: [
            {
              role: "assistant",
              content:
                "👋 Hello! I'm NightGuide. What kind of movies or shows are you looking for?",
              timestamp: new Date(),
            },
          ],
          conversationHistory: [],
        }),
    }),
    {
      name: "movie-night-chat-store",
    },
  ),
);
