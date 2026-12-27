import { supabaseClient } from "@/lib/supabase";

export interface ChatContent {
  role: "user" | "model";
  parts: { text: string }[];
}

export interface AskAIOptions {
  mode?: "movienight" | "custom";
  customApiKey?: string;
  personalPrompt?: string;
}

const envApiKey =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.NEXT_PUBLIC_GEMINI_API_KEY ||
  "";

const EDGE_FUNCTION_NAME = "nightguide";
const NIGHTGUIDE_EDGE_URL =
  import.meta.env.VITE_NIGHTGUIDE_EDGE_URL ||
  "https://cxqfugwoknkrzwcxjtmp.supabase.co/functions/v1/nightguide";
const hasSupabaseEnv = Boolean(
  (import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL) &&
    (import.meta.env.VITE_SUPABASE_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_KEY),
);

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

function buildEffectiveSystemPrompt(personalPrompt?: string): string {
  const cleanPersonal = personalPrompt?.trim();
  if (!cleanPersonal) return SYSTEM_PROMPT;
  return `${SYSTEM_PROMPT}\nUSER PERSONAL PREFERENCES (ALWAYS RESPECT THESE):\n${cleanPersonal}\n`;
}

async function askViaEdgeFunction(
  prompt: string,
  historyToUse: ChatContent[],
) {
  try {
    let data: { text?: string; error?: string } | null = null;

    if (hasSupabaseEnv) {
      const result = await supabaseClient.functions.invoke<{
        text?: string;
        error?: string;
      }>(EDGE_FUNCTION_NAME, {
        body: {
          prompt,
          history: historyToUse,
        },
      });

      if (result.error) {
        let serverErrorMsg = "";
        const errCtx = (result.error as { context?: Response }).context;
        if (errCtx && typeof errCtx.json === "function") {
          try {
            const errBody = (await errCtx.json()) as { error?: string };
            if (errBody?.error) serverErrorMsg = errBody.error;
          } catch {
            // ignore non-JSON error context
          }
        }
        console.error("[NightGuide Edge Error]:", result.error);
        return {
          text:
            serverErrorMsg ||
            "⚠️ MovieNight AI service is currently unavailable. You can switch to your own Gemini API key in NightGuide Settings.",
          newHistory: historyToUse,
        };
      }

      data = result.data;
    } else {
      const anonKey =
        import.meta.env.VITE_SUPABASE_KEY ||
        import.meta.env.NEXT_PUBLIC_SUPABASE_KEY ||
        "";
      const response = await fetch(NIGHTGUIDE_EDGE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(anonKey
            ? {
                apikey: anonKey,
                Authorization: `Bearer ${anonKey}`,
              }
            : {}),
        },
        body: JSON.stringify({
          prompt,
          history: historyToUse,
        }),
      });

      data = (await response.json().catch(() => null)) as {
        text?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        return {
          text:
            data?.error ||
            "⚠️ MovieNight AI service is currently unavailable. You can switch to your own Gemini API key in NightGuide Settings.",
          newHistory: historyToUse,
        };
      }
    }

    if (data?.error || !data?.text) {
      return {
        text: data?.error || "⚠️ Sorry, MovieNight AI couldn't generate a response.",
        newHistory: historyToUse,
      };
    }

    let updatedHistory: ChatContent[] = [
      ...historyToUse,
      { role: "user", parts: [{ text: prompt }] },
      { role: "model", parts: [{ text: data.text }] },
    ];
    if (updatedHistory.length > MAX_HISTORY) {
      updatedHistory = updatedHistory.slice(-MAX_HISTORY);
    }
    conversationHistory = updatedHistory;

    return { text: data.text, newHistory: updatedHistory };
  } catch (err) {
    console.error("[NightGuide Edge Exception]:", err);
    return {
      text: "⚠️ Connection error reaching MovieNight AI. Try again or use your own Gemini API key in Settings.",
      newHistory: historyToUse,
    };
  }
}

async function askWithGeminiKey(
  prompt: string,
  historyToUse: ChatContent[],
  apiKey: string,
  personalPrompt?: string,
) {
  if (!apiKey) {
    return {
      text: "⚠️ No Gemini API key configured. Open NightGuide Settings (⚙️) to add your API key or switch to MovieNight AI.",
      newHistory: historyToUse,
    };
  }

  const contents: ChatContent[] = [
    { role: "user", parts: [{ text: buildEffectiveSystemPrompt(personalPrompt) }] },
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
        return {
          text: handleStatusError(response.status),
          newHistory: historyToUse,
        };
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
          newHistory: historyToUse,
        };
      }
    }
  }

  return {
    text: "⚠️ All models are currently unavailable. Please try again in a moment.",
    newHistory: historyToUse,
  };
}

export async function askAI(
  prompt: string,
  history: ChatContent[] = [],
  options: AskAIOptions = {},
) {
  const historyToUse = history.length ? history : conversationHistory;
  const mode = options.mode ?? "movienight";

  if (mode === "custom") {
    const key = options.customApiKey?.trim() || envApiKey;
    return askWithGeminiKey(prompt, historyToUse, key, options.personalPrompt);
  }

  return askViaEdgeFunction(prompt, historyToUse);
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
  if (status === 401 || status === 403 || status === 400) {
    return "⚠️ Authentication error. Please check your Gemini API key.";
  }
  return "⚠️ Something went wrong. Please try again.";
}
