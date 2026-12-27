import { useState } from "react";
import type { Message } from "@/constant/types";
import {
  askAI,
  clearConversation,
  getQuickSuggestions,
} from "@/services/nightGuideService";

const INITIAL_MESSAGE: Message = {
  role: "assistant",
  content:
    "👋 Hello! I'm **NightGuide AI**. What kind of movie or TV show are you in the mood for tonight?",
  timestamp: new Date(),
};

export function useNightGuideChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);

  const suggestions = getQuickSuggestions();

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? message).trim();
    if (!textToSend || loading) return false;

    const userMessage: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const aiResult = await askAI(textToSend);
      const responseText =
        typeof aiResult === "string" ? aiResult : aiResult.text;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: responseText,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error("Night Guide error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }

    return true;
  };

  const resetChat = () => {
    clearConversation();
    setMessages([{ ...INITIAL_MESSAGE, timestamp: new Date() }]);
  };

  return {
    message,
    setMessage,
    messages,
    loading,
    suggestions,
    sendMessage,
    resetChat,
  };
}
