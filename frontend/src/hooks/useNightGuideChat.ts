import { useState } from "react";
import type { Message } from "@/constant/types";
import {
  askAI,
  clearConversation,
  getQuickSuggestions,
} from "@/services/nightGuideService";
import { useChatStore } from "@/store/useChatStore";

export function useNightGuideChat() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const messages = useChatStore((state) => state.messages);
  const conversationHistory = useChatStore((state) => state.conversationHistory);
  const aiMode = useChatStore((state) => state.aiMode);
  const customApiKey = useChatStore((state) => state.customApiKey);
  const personalPrompt = useChatStore((state) => state.personalPrompt);
  const addMessage = useChatStore((state) => state.addMessage);
  const setHistory = useChatStore((state) => state.setHistory);
  const clearChat = useChatStore((state) => state.clearChat);

  const suggestions = getQuickSuggestions();

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? message).trim();
    if (!textToSend || loading) return false;

    const userMessage: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    addMessage(userMessage);
    setMessage("");
    setLoading(true);

    try {
      const aiResult = await askAI(textToSend, conversationHistory, {
        mode: aiMode,
        customApiKey,
        personalPrompt,
      });
      const responseText =
        typeof aiResult === "string" ? aiResult : aiResult.text;

      if (typeof aiResult !== "string" && Array.isArray(aiResult.newHistory)) {
        setHistory(aiResult.newHistory);
      }

      addMessage({
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Night Guide error:", error);
      addMessage({
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }

    return true;
  };

  const resetChat = () => {
    clearConversation();
    clearChat();
  };

  return {
    message,
    setMessage,
    messages,
    loading,
    suggestions,
    aiMode,
    customApiKey,
    personalPrompt,
    sendMessage,
    resetChat,
  };
}
