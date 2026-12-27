export interface ChatContent {
  role: "user" | "model";
  parts: { text: string }[];
}

const apiKey =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.NEXT_PUBLIC_GEMINI_API_KEY ||
  "";

const MODEL_PRIORITY = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-pro",
  "gemini-1.5-flash",
];

const SYSTEM_PROMPT = `
You are NightGuide, a friendly and knowledgeable AI assistant specializing in movies and TV shows. 🎬

YOUR ONLY JOB:
- Recommend great movies and TV shows based on the user's request
- Use your knowledge to pick the best, most relevant titles
- You do NOT have access to a database — just your training knowledge

RESPONSE FORMAT (STRICT — ALWAYS FOLLOW):
For movies:
🎬 **Exact Movie Title** (Year) - One-line description.

For TV shows:
📺 **Exact TV Show Title** (Year) - One-line description.

RULES:
- Use the EXACT English title as it appears on TMDB
- Always include the 4-digit release year in parentheses
- Recommend 3 to 5 titles per response unless asked for more
- Keep descriptions concise (one sentence max)
- Never invent fake titles or release years
`;

const MAX_HISTORY = 20;
let conversationHistory: ChatContent[] = [];

export async function askAI(prompt: string, history: ChatContent[] = []) {
  if (!apiKey) {
    return {
      text: "⚠️ Gemini API key is not configured. Add VITE_GEMINI_API_KEY to your .env file.",
      newHistory: history,
    };
  }

  const historyToUse = history.length ? history : conversationHistory;
  const contents: ChatContent[] = [
    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
    {
      role: "model",
      parts: [
        {
          text: "Got it! I'm NightGuide — ready to find your next favourite movie or show. Just tell me what you're in the mood for! 🎬",
        },
      ],
    },
    ...historyToUse,
    { role: "user", parts: [{ text: prompt }] },
  ];

  for (let i = 0; i < MODEL_PRIORITY.length; i += 1) {
    const modelName = MODEL_PRIORITY[i];
    const isLastModel = i === MODEL_PRIORITY.length - 1;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents }),
        },
      );

      if (!response.ok) {
        const isRetryable =
          response.status === 429 ||
          response.status === 503 ||
          response.status === 404;

        if (!isLastModel && isRetryable) continue;
        return { text: handleStatusError(response.status), newHistory: history };
      }

      const json = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const text =
        json.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() || "Sorry, I couldn't generate a response.";

      let updatedHistory: ChatContent[] = [
        ...historyToUse,
        { role: "user", parts: [{ text: prompt }] },
        { role: "model", parts: [{ text }] },
      ];
      if (updatedHistory.length > MAX_HISTORY) {
        updatedHistory = updatedHistory.slice(-MAX_HISTORY);
      }
      conversationHistory = updatedHistory;

      return { text, newHistory: updatedHistory };
    } catch (error) {
      console.warn(`[NightGuide] Model "${modelName}" failed:`, error);
      if (isLastModel) {
        return {
          text: "⚠️ Connection error. Please check your internet connection.",
          newHistory: history,
        };
      }
    }
  }

  return {
    text: "⚠️ All models are currently unavailable. Please try again in a moment.",
    newHistory: history,
  };
}

export function clearConversation() {
  conversationHistory = [];
}

export function getQuickSuggestions(): string[] {
  return [
    "Recommend sci-fi movies like Inception",
    "What are some good comedy shows?",
    "Suggest thriller movies from 2023",
    "Movies similar to The Dark Knight",
    "Best animated films for family night",
  ];
}

function handleStatusError(status: number): string {
  if (status === 429) {
    return "⚠️ All models are rate-limited right now. Please wait a moment and try again.";
  }
  if (status === 401 || status === 403) {
    return "⚠️ Authentication error. Please check your Gemini API key.";
  }
  return "⚠️ Something went wrong. Please try again.";
}
