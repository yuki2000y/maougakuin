import { describe, expect, it } from "vitest";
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

describe("multiplayer router", () => {
  it("creates a session with a unique code", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.multiplayer.createSession();

    expect(result.success).toBe(true);
    expect(result.sessionCode).toBeDefined();
    expect(result.sessionCode).toMatch(/^[A-Z0-9_]{6}$/);
    expect(result.sessionId).toBeDefined();
  });

  it("allows joining a session with a valid code", async () => {
    const hostCtx = createAuthContext(1);
    const guestCtx = createAuthContext(2);

    const hostCaller = appRouter.createCaller(hostCtx.ctx);
    const guestCaller = appRouter.createCaller(guestCtx.ctx);

    // ホストがセッションを作成
    const createResult = await hostCaller.multiplayer.createSession();
    expect(createResult.success).toBe(true);

    // ゲストが参加
    const joinResult = await guestCaller.multiplayer.joinSession({
      sessionCode: createResult.sessionCode,
    });

    expect(joinResult.success).toBe(true);
    expect(joinResult.sessionId).toBe(createResult.sessionId);
  });

  it("saves character information", async () => {
    const hostCtx = createAuthContext(1);
    const hostCaller = appRouter.createCaller(hostCtx.ctx);

    const createResult = await hostCaller.multiplayer.createSession();
    const sessionId = createResult.sessionId;

    const saveResult = await hostCaller.multiplayer.saveCharacter({
      sessionId,
      characterName: "ギルベア=アレストリア",
      characterRace: "魔族(古代種)",
      characterOrigin: "創造の力",
      initialLocation: "魔王学院・校門",
      initialSituation: "2000年前の戦いから転生したばかり",
    });

    expect(saveResult.success).toBe(true);

    // セッション情報を取得して確認
    const sessionResult = await hostCaller.multiplayer.getSession({
      sessionId,
    });

    expect(sessionResult.success).toBe(true);
    expect(sessionResult.characters).toHaveLength(1);
    expect(sessionResult.characters[0].characterName).toBe(
      "ギルベア=アレストリア"
    );
  });

  it("allows players to set ready status", async () => {
    const hostCtx = createAuthContext(1);
    const guestCtx = createAuthContext(2);

    const hostCaller = appRouter.createCaller(hostCtx.ctx);
    const guestCaller = appRouter.createCaller(guestCtx.ctx);

    // セッション作成
    const createResult = await hostCaller.multiplayer.createSession();
    const sessionId = createResult.sessionId;

    // ゲスト参加
    await guestCaller.multiplayer.joinSession({
      sessionCode: createResult.sessionCode,
    });

    // ホストが準備完了
    const hostReadyResult = await hostCaller.multiplayer.setReady({
      sessionId,
      ready: true,
    });

    expect(hostReadyResult.success).toBe(true);
    expect(hostReadyResult.bothReady).toBe(0); // ゲストはまだ（0 = false）

    // ゲストが準備完了
    const guestReadyResult = await guestCaller.multiplayer.setReady({
      sessionId,
      ready: true,
    });

    expect(guestReadyResult.success).toBe(true);
    expect(guestReadyResult.bothReady).toBe(1); // 両方準備完了（1 = true）
  });

  it("records story actions", async () => {
    const hostCtx = createAuthContext(1);
    const hostCaller = appRouter.createCaller(hostCtx.ctx);

    const createResult = await hostCaller.multiplayer.createSession();
    const sessionId = createResult.sessionId;

    const recordResult = await hostCaller.multiplayer.recordAction({
      sessionId,
      action: "アノスを探す",
      storyResponse: "アノスは学院の中庭にいた",
      location: "魔王学院・中庭",
      magicCost: 50,
    });

    expect(recordResult.success).toBe(true);

    // 履歴を取得して確認
    const historyResult = await hostCaller.multiplayer.getHistory({
      sessionId,
    });

    expect(historyResult.success).toBe(true);
    expect(historyResult.history).toHaveLength(1);
    expect(historyResult.history[0].action).toBe("アノスを探す");
  });
});
