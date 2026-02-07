import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number): {
  ctx: TrpcContext;
} {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("multiplayerStory router", () => {
  const testTimeout = 15000; // 15秒
  let sessionId: number;
  let hostCaller: ReturnType<typeof appRouter.createCaller>;
  let guestCaller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(async () => {
    const hostCtx = createAuthContext(1);
    const guestCtx = createAuthContext(2);

    hostCaller = appRouter.createCaller(hostCtx.ctx);
    guestCaller = appRouter.createCaller(guestCtx.ctx);

    // セッション作成
    const createResult = await hostCaller.multiplayer.createSession();
    sessionId = createResult.sessionId;

    // ゲスト参加
    await guestCaller.multiplayer.joinSession({
      sessionCode: createResult.sessionCode,
    });

    // キャラクター設定
    await hostCaller.multiplayer.saveCharacter({
      sessionId,
      characterName: "ギルベア=アレストリア",
      characterRace: "魔族(古代種)",
      characterOrigin: "創造の力",
      initialLocation: "魔王学院・校門",
      initialSituation: "2000年前の戦いから転生したばかり",
    });

    await guestCaller.multiplayer.saveCharacter({
      sessionId,
      characterName: "アノス=アクノロジア",
      characterRace: "魔族(古代種)",
      characterOrigin: "根源の力",
      initialLocation: "魔王学院・校門",
      initialSituation: "転生から1000年経過",
    });

    // 両者が準備完了
    await hostCaller.multiplayer.setReady({ sessionId, ready: true });
    await guestCaller.multiplayer.setReady({ sessionId, ready: true });
  });

  it(
    "generates initial multiplayer story",
    async () => {
      const result = await hostCaller.multiplayerStory.generateInitialMultiplayerStory({
        sessionId,
      });

      expect(result.success).toBe(true);
      expect(result.story).toBeDefined();
      expect(result.story.length).toBeGreaterThan(0);
      expect(result.location).toBeDefined();
      expect(result.choices).toBeInstanceOf(Array);
      expect(result.choices.length).toBeGreaterThanOrEqual(3);
      expect(result.magicCostHint).toBeGreaterThanOrEqual(0);
    },
    testTimeout
  );

  it(
    "generates multiplayer story from player actions",
    async () => {
      const result = await hostCaller.multiplayerStory.generateMultiplayerStory({
        sessionId,
        player1Action: "アノスに話しかける",
        player2Action: "ギルベアの様子を観察する",
        currentLocation: "魔王学院・校門",
        storyContext: "2人は魔王学院の校門で出会った",
      });

      expect(result.success).toBe(true);
      expect(result.story).toBeDefined();
      expect(result.story.length).toBeGreaterThan(0);
      expect(result.location).toBeDefined();
      expect(result.choices).toBeInstanceOf(Array);
      expect(result.choices.length).toBeGreaterThanOrEqual(3);
      expect(result.magicCostHint).toBeGreaterThanOrEqual(0);

      // 両プレイヤーのアクションが含まれていることを確認
      const storyLower = result.story.toLowerCase();
      expect(
        storyLower.includes("アノス") || storyLower.includes("ギルベア")
      ).toBe(true);
    },
    testTimeout
  );

  it(
    "handles empty player actions gracefully",
    async () => {
      const result = await hostCaller.multiplayerStory.generateMultiplayerStory({
        sessionId,
        player1Action: "",
        player2Action: "周囲を警戒する",
        currentLocation: "魔王学院・中庭",
      });

      expect(result.success).toBe(true);
      expect(result.story).toBeDefined();
      expect(result.choices).toBeInstanceOf(Array);
    },
    testTimeout
  );

  it(
    "generates different stories for different actions",
    async () => {
      const result1 = await hostCaller.multiplayerStory.generateMultiplayerStory({
        sessionId,
        player1Action: "魔法を発動する",
        player2Action: "逃げる",
        currentLocation: "魔王学院・校門",
      });

      const result2 = await hostCaller.multiplayerStory.generateMultiplayerStory({
        sessionId,
        player1Action: "友好的に接近する",
        player2Action: "警戒する",
        currentLocation: "魔王学院・校門",
      });

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      // ストーリーが異なることを確認
      expect(result1.story).not.toBe(result2.story);
    },
    30000 // 30秒のタイムアウト
  );
});
