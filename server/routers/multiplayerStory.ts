import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { multiplayerCharacters } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const multiplayerStoryRouter = router({
  // 両プレイヤーのアクションを組み合わせてストーリーを生成
  generateMultiplayerStory: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        player1Action: z.string(),
        player2Action: z.string(),
        currentLocation: z.string(),
        storyContext: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        // キャラクター情報を取得
        const characters = await db
          .select()
          .from(multiplayerCharacters)
          .where(eq(multiplayerCharacters.sessionId, input.sessionId));

        if (characters.length < 2) {
          throw new Error("Both players must have characters set");
        }

        const player1Char = characters[0];
        const player2Char = characters[1];

        // システムプロンプト
        const systemPrompt = `あなたは「魔王学院の不適合者」の世界観でストーリーを生成するAIです。

【ゲーム設定】
- 時間軸：アノス=アクノロジアが魔王学院に入学した直後
- 舞台：魔王学院およびその周辺
- 特徴：2000年の時を経て転生した魔族たちが、現代の魔王学院で新たな物語を紡ぐ

【プレイヤー情報】
プレイヤー1: ${player1Char.characterName}
- 種族: ${player1Char.characterRace}
- 根源: ${player1Char.characterOrigin}

プレイヤー2: ${player2Char.characterName}
- 種族: ${player2Char.characterRace}
- 根源: ${player2Char.characterOrigin}

【指示】
2人のプレイヤーが同時に行動します。その相互作用を含めた統一されたストーリーを生成してください。
- 両プレイヤーの行動を自然に組み合わせる
- 魔法や根源の力を活用したドラマティックな展開
- 次のシーンへの選択肢を3-4個生成
- 各選択肢には簡潔な説明を付ける

【出力形式】
以下のJSON形式で出力してください：
{
  "story": "ストーリー本文（複数段落可）",
  "location": "現在の場所",
  "choices": [
    { "text": "選択肢1", "description": "説明" },
    { "text": "選択肢2", "description": "説明" },
    { "text": "選択肢3", "description": "説明" }
  ],
  "magicCostHint": 数値（0-100）
}`;

        // ユーザープロンプト
        const userPrompt = `【現在の状況】
場所: ${input.currentLocation}
${input.storyContext ? `背景: ${input.storyContext}` : ""}

【プレイヤーのアクション】
${player1Char.characterName}: ${input.player1Action}
${player2Char.characterName}: ${input.player2Action}

これらのアクションが同時に起こる場面を描いてください。`;

        // LLMを呼び出し
        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "multiplayer_story",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  story: { type: "string" },
                  location: { type: "string" },
                  choices: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        text: { type: "string" },
                        description: { type: "string" },
                      },
                      required: ["text", "description"],
                    },
                  },
                  magicCostHint: { type: "number" },
                },
                required: ["story", "location", "choices", "magicCostHint"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message.content;
        if (!content || typeof content !== "string") {
          throw new Error("No response from LLM");
        }

        const parsedResponse = JSON.parse(content);

        return {
          success: true,
          story: parsedResponse.story,
          location: parsedResponse.location,
          choices: parsedResponse.choices,
          magicCostHint: parsedResponse.magicCostHint,
        };
      } catch (error) {
        console.error("Failed to generate multiplayer story:", error);
        throw error;
      }
    }),

  // 両プレイヤーが準備完了したときに初期ストーリーを生成
  generateInitialMultiplayerStory: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        const characters = await db
          .select()
          .from(multiplayerCharacters)
          .where(eq(multiplayerCharacters.sessionId, input.sessionId));

        if (characters.length < 2) {
          throw new Error("Both players must have characters set");
        }

        const player1Char = characters[0];
        const player2Char = characters[1];

        const systemPrompt = `あなたは「魔王学院の不適合者」の世界観でストーリーを生成するAIです。

【ゲーム設定】
- 時間軸：アノス=アクノロジアが魔王学院に入学した直後
- 舞台：魔王学院およびその周辺
- 特徴：2000年の時を経て転生した魔族たちが、現代の魔王学院で新たな物語を紡ぐ

【プレイヤー情報】
プレイヤー1: ${player1Char.characterName}
- 種族: ${player1Char.characterRace}
- 根源: ${player1Char.characterOrigin}
- 初期状況: ${player1Char.initialSituation || "転生したばかり"}

プレイヤー2: ${player2Char.characterName}
- 種族: ${player2Char.characterRace}
- 根源: ${player2Char.characterOrigin}
- 初期状況: ${player2Char.initialSituation || "転生したばかり"}

【指示】
2人のプレイヤーが魔王学院で出会う場面を描いてください。
- 両者の初対面のシーン
- 魔王学院の雰囲気を表現
- 次のアクションへの選択肢を3-4個生成`;

        const userPrompt = `2人のプレイヤーが魔王学院で初めて出会う場面を描いてください。
場所: ${player1Char.initialLocation}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "multiplayer_story",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  story: { type: "string" },
                  location: { type: "string" },
                  choices: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        text: { type: "string" },
                        description: { type: "string" },
                      },
                      required: ["text", "description"],
                    },
                  },
                  magicCostHint: { type: "number" },
                },
                required: ["story", "location", "choices", "magicCostHint"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message.content;
        if (!content || typeof content !== "string") {
          throw new Error("No response from LLM");
        }

        const parsedResponse = JSON.parse(content);

        return {
          success: true,
          story: parsedResponse.story,
          location: parsedResponse.location,
          choices: parsedResponse.choices,
          magicCostHint: parsedResponse.magicCostHint,
        };
      } catch (error) {
        console.error("Failed to generate initial multiplayer story:", error);
        throw error;
      }
    }),
});
