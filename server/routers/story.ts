import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";

const SYSTEM_PROMPT = `あなたは「魔王学院の不適合者」の世界観を完全に理解したストーリーテラーです。

【設定】
- 舞台：魔王学院（デルゾゲード）
- 主人公：ギルベア=アレストリア（女性、魔王アノス=ヴォルディゴードの側近）
- 時代：2000年後の現代。アノスが魔王学院に入学した直後
- 状況：2000年前の戦いから転生したばかり
- 根源：創造の力を持つ古代種の魔族

【重要な設定要素】
1. ギルベアは女性で、魔王の左腕として絶大な力を持つ
2. 創世の魔眼で周囲を完全に解析できる
3. 創万杖ヴァルナガで万物を創造できる
4. 魔王学院は人間と魔族の共存を目指す学園
5. 守衛や教師たちはギルベアの力を理解していない者が多い
6. アノス様（魔王）は学園に入学したばかり。ギルベアはアノスを探している
7. ギルベアは2000年前の戦いから転生したばかりで、この時代に適応しようとしている

【ストーリー生成ルール】
- ユーザーの行動に対して、その世界観に合った結果を生成する
- 魔法の詳細な描写を含める
- キャラクターの反応はリアルで、ギルベアの力を知らない者は驚嘆する
- 次のシーンへの自然な流れを作る
- 日本語で、文学的で魅力的な表現を使う
- 段落は適度に改行して読みやすくする
- HTMLタグは使わない（プレーンテキスト）
- ギルベアが女性であることを表現に反映させる
- アノスが学園に入学したばかりという時間軸を意識する
- ギルベアが転生したばかりで、この時代に戸惑う場面も含める

【応答形式】
ストーリー本文（300-500文字）の後に、JSON形式で以下を返す：
\`\`\`json
{
  "story": "ストーリー本文",
  "choices": [
    {"text": "選択肢1", "description": "簡潔な説明"},
    {"text": "選択肢2", "description": "簡潔な説明"},
    {"text": "選択肢3", "description": "簡潔な説明"}
  ],
  "location": "現在地",
  "magicCostHint": "推奨される魔力消費量（0-500）"
}
\`\`\``;

export const storyRouter = router({
  generateStory: publicProcedure
    .input(
      z.object({
        userAction: z.string().describe("ユーザーが実行したい行動"),
        currentLocation: z.string().optional().describe("現在地"),
        storyContext: z.string().optional().describe("これまでのストーリーコンテキスト"),
      })
    )
    .mutation(async ({ input }) => {
      const userMessage = `
【現在の状況】
${input.currentLocation ? `場所：${input.currentLocation}` : ""}
${input.storyContext ? `\nこれまでのストーリー：${input.storyContext}` : ""}

【ユーザーの行動】
${input.userAction}

上記の行動に対して、魔王学院の世界観に合ったストーリーを生成してください。
ストーリー本文の後、JSON形式で選択肢と情報を返してください。`;

      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            {
              role: "user",
              content: userMessage,
            },
          ],
        });

        const rawContent = response.choices[0]?.message.content || "";
        const content = typeof rawContent === "string" ? rawContent : "";

        // JSONを抽出
        const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
        let parsedResponse;

        if (jsonMatch) {
          try {
            parsedResponse = JSON.parse(jsonMatch[1]);
          } catch {
            // JSONパースに失敗した場合、テキストを分割して処理
            const parts = content.split("```json");
            parsedResponse = {
              story: parts[0]?.trim() || content,
              choices: [
                { text: "続ける", description: "ストーリーを続ける" },
                { text: "別の行動をする", description: "別の選択肢を試す" },
              ],
              location: input.currentLocation || "魔王学院",
              magicCostHint: 100,
            };
          }
        } else {
          // JSONが見つからない場合
          parsedResponse = {
            story: content,
            choices: [
              { text: "続ける", description: "ストーリーを続ける" },
              { text: "別の行動をする", description: "別の選択肢を試す" },
            ],
            location: input.currentLocation || "魔王学院",
            magicCostHint: 100,
          };
        }

        return {
          success: true,
          story: parsedResponse.story || content,
          choices: parsedResponse.choices || [],
          location: parsedResponse.location || input.currentLocation || "魔王学院",
          magicCostHint: parsedResponse.magicCostHint || 100,
        };
      } catch (error) {
        console.error("[Story Generation Error]", error);
        return {
          success: false,
          error: "ストーリー生成に失敗しました",
          story: "申し訳ありません。ストーリーの生成に一時的な問題が発生しました。もう一度お試しください。",
          choices: [
            { text: "もう一度試す", description: "再度実行" },
            { text: "別の行動をする", description: "別の選択肢を試す" },
          ],
          location: input.currentLocation || "魔王学院",
          magicCostHint: 0,
        };
      }
    }),

  generateChoices: publicProcedure
    .input(
      z.object({
        storyText: z.string().describe("現在のストーリー"),
        location: z.string().optional().describe("現在地"),
      })
    )
    .mutation(async ({ input }) => {
      const userMessage = `
現在のストーリー：
${input.storyText}

このストーリーの次のステップとして、ギルベアが取り得る3つの自然な選択肢を生成してください。
JSON形式で以下を返してください：
\`\`\`json
{
  "choices": [
    {"text": "選択肢1", "description": "簡潔な説明"},
    {"text": "選択肢2", "description": "簡潔な説明"},
    {"text": "選択肢3", "description": "簡潔な説明"}
  ]
}
\`\`\``;

      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            {
              role: "user",
              content: userMessage,
            },
          ],
        });

        const rawContent = response.choices[0]?.message.content || "";
        const content = typeof rawContent === "string" ? rawContent : "";
        const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);

        let choices = [];
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[1]);
            choices = parsed.choices || [];
          } catch {
            choices = [
              { text: "続ける", description: "ストーリーを続ける" },
              { text: "別の行動をする", description: "別の選択肢を試す" },
            ];
          }
        }

        return {
          success: true,
          choices,
        };
      } catch (error) {
        console.error("[Choices Generation Error]", error);
        return {
          success: false,
          choices: [
            { text: "もう一度試す", description: "再度実行" },
            { text: "別の行動をする", description: "別の選択肢を試す" },
          ],
        };
      }
    }),
});
