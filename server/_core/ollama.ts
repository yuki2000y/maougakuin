/**
 * Ollama LLM Integration
 * ローカルOllamaサーバーを使用してストーリー生成を行う
 */

export interface OllamaMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OllamaRequest {
  model: string;
  messages: OllamaMessage[];
  stream: boolean;
  temperature?: number;
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "tinyllama";

/**
 * Ollamaサーバーにリクエストを送信してストーリーを生成
 */
export async function invokeOllama(messages: OllamaMessage[]): Promise<string> {
  try {
    const payload: OllamaRequest = {
      model: OLLAMA_MODEL,
      messages,
      stream: false,
      temperature: 0.7,
    };

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(
        `Ollama API error: ${response.status} ${response.statusText}`
      );
    }

    const data: OllamaResponse = await response.json();
    return data.message.content;
  } catch (error) {
    console.error("[Ollama Error]", error);
    throw new Error(
      `Failed to invoke Ollama: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * JSONレスポンスをパースする
 */
export function parseJsonResponse(content: string): Record<string, unknown> {
  // JSONブロックを探す
  const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[1]);
    } catch {
      // JSONパースに失敗した場合、別の方法を試す
    }
  }

  // JSONが直接含まれている場合
  try {
    const jsonStart = content.indexOf("{");
    const jsonEnd = content.lastIndexOf("}");
    if (jsonStart !== -1 && jsonEnd !== -1) {
      return JSON.parse(content.substring(jsonStart, jsonEnd + 1));
    }
  } catch {
    // パース失敗
  }

  // JSONが見つからない場合は、テキストをそのまま返す
  return {
    story: content,
    choices: [
      { text: "続ける", description: "ストーリーを続ける" },
      { text: "別の行動をする", description: "別の選択肢を試す" },
    ],
    location: "魔王学院",
    magicCostHint: 100,
  };
}
