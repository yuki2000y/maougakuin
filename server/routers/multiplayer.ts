import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import {
  multiplayerSessions,
  multiplayerCharacters,
  multiplayerStoryHistory,
} from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

// セッションコード生成（6文字の英数字）
const generateSessionCode = () => {
  return nanoid(6).toUpperCase();
};

export const multiplayerRouter = router({
  // ホストとしてセッションを作成
  createSession: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const sessionCode = generateSessionCode();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24時間後

    try {
      const result = await db.insert(multiplayerSessions).values({
        sessionCode,
        hostUserId: ctx.user.id,
        status: "waiting",
        expiresAt,
      });

      const sessionId = result[0]?.insertId;

      return {
        success: true,
        sessionCode,
        sessionId,
      };
    } catch (error) {
      console.error("Failed to create session:", error);
      throw new Error("Failed to create session");
    }
  }),

  // セッションコードで参加
  joinSession: protectedProcedure
    .input(z.object({ sessionCode: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        const sessions = await db
          .select()
          .from(multiplayerSessions)
          .where(eq(multiplayerSessions.sessionCode, input.sessionCode));

        if (sessions.length === 0) {
          throw new Error("Session not found");
        }

        const session = sessions[0];

        if (session.hostUserId === ctx.user.id) {
          throw new Error("Cannot join your own session");
        }

        // 3人までプレイ可能
        if (!session.guestUserId) {
          // ゲストスロットが空いている
          await db
            .update(multiplayerSessions)
            .set({
              guestUserId: ctx.user.id,
              status: "character_setup",
            })
            .where(eq(multiplayerSessions.id, session.id));
        } else if (!session.thirdPlayerId) {
          // 3番目のプレイヤースロットが空いている
          await db
            .update(multiplayerSessions)
            .set({
              thirdPlayerId: ctx.user.id,
              status: "character_setup",
            })
            .where(eq(multiplayerSessions.id, session.id));
        } else {
          throw new Error("Session is full (max 3 players)");
        }

        return {
          success: true,
          sessionId: session.id,
          sessionCode: session.sessionCode,
        };
      } catch (error) {
        console.error("Failed to join session:", error);
        throw error;
      }
    }),

  // セッション情報を取得
  getSession: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        const sessions = await db
          .select()
          .from(multiplayerSessions)
          .where(eq(multiplayerSessions.id, input.sessionId));

        if (sessions.length === 0) {
          throw new Error("Session not found");
        }

        const session = sessions[0];

        // ホスト、ゲスト、3番目のプレイヤーのみアクセス可能
        if (
          session.hostUserId !== ctx.user.id &&
          session.guestUserId !== ctx.user.id &&
          session.thirdPlayerId !== ctx.user.id
        ) {
          throw new Error("Unauthorized");
        }

        // キャラクター情報を取得
        const characters = await db
          .select()
          .from(multiplayerCharacters)
          .where(eq(multiplayerCharacters.sessionId, session.id));

        return {
          success: true,
          session,
          characters,
        };
      } catch (error) {
        console.error("Failed to get session:", error);
        throw error;
      }
    }),

  // キャラクター設定を保存
  saveCharacter: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        characterName: z.string(),
        characterRace: z.string(),
        characterOrigin: z.string(),
        initialLocation: z.string(),
        initialSituation: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        // 既存のキャラクターを削除
        await db
          .delete(multiplayerCharacters)
          .where(
            and(
              eq(multiplayerCharacters.sessionId, input.sessionId),
              eq(multiplayerCharacters.userId, ctx.user.id)
            )
          );

        // 新しいキャラクターを保存
        await db.insert(multiplayerCharacters).values({
          sessionId: input.sessionId,
          userId: ctx.user.id,
          characterName: input.characterName,
          characterRace: input.characterRace,
          characterOrigin: input.characterOrigin,
          initialLocation: input.initialLocation,
          initialSituation: input.initialSituation,
        });

        return {
          success: true,
        };
      } catch (error) {
        console.error("Failed to save character:", error);
        throw error;
      }
    }),

  // 準備完了状態を更新
  setReady: protectedProcedure
    .input(z.object({ sessionId: z.number(), ready: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        const sessions = await db
          .select()
          .from(multiplayerSessions)
          .where(eq(multiplayerSessions.id, input.sessionId));

        if (sessions.length === 0) {
          throw new Error("Session not found");
        }

        const session = sessions[0];
        const isHost = session.hostUserId === ctx.user.id;
        const isGuest = session.guestUserId === ctx.user.id;
        const isThirdPlayer = session.thirdPlayerId === ctx.user.id;

        if (!isHost && !isGuest && !isThirdPlayer) {
          throw new Error("Unauthorized");
        }

        const updateData: any = {};
        if (isHost) {
          updateData.hostReady = input.ready ? 1 : 0;
        } else if (isGuest) {
          updateData.guestReady = input.ready ? 1 : 0;
        } else if (isThirdPlayer) {
          updateData.thirdPlayerReady = input.ready ? 1 : 0;
        }

        // 準備完了状態を更新
        await db
          .update(multiplayerSessions)
          .set(updateData)
          .where(eq(multiplayerSessions.id, input.sessionId));

        // 最新のセッション情報を取得
        const updatedSessions = await db
          .select()
          .from(multiplayerSessions)
          .where(eq(multiplayerSessions.id, input.sessionId));

        const updated = updatedSessions[0];
        
        // 参加しているプレイヤー数に応じて準備完了判定
        let allReady = false;
        if (updated.thirdPlayerId) {
          // 3人プレイ
          allReady = Boolean(updated.hostReady) && Boolean(updated.guestReady) && Boolean(updated.thirdPlayerReady);
        } else if (updated.guestUserId) {
          // 2人プレイ
          allReady = Boolean(updated.hostReady) && Boolean(updated.guestReady);
        }

        if (allReady && updated.status !== "playing") {
          await db
            .update(multiplayerSessions)
            .set({ status: "playing" })
            .where(eq(multiplayerSessions.id, input.sessionId));
        }

        return {
          success: true,
          allReady: allReady,
        };
      } catch (error) {
        console.error("Failed to set ready:", error);
        throw error;
      }
    }),

  // ストーリーアクションを記録
  recordAction: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        action: z.string(),
        storyResponse: z.string().optional(),
        location: z.string().optional(),
        magicCost: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        await db.insert(multiplayerStoryHistory).values({
          sessionId: input.sessionId,
          userId: ctx.user.id,
          action: input.action,
          storyResponse: input.storyResponse,
          location: input.location,
          magicCost: input.magicCost || 0,
        });

        return {
          success: true,
        };
      } catch (error) {
        console.error("Failed to record action:", error);
        throw error;
      }
    }),

  // セッション履歴を取得
  getHistory: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }

      try {
        const history = await db
          .select()
          .from(multiplayerStoryHistory)
          .where(eq(multiplayerStoryHistory.sessionId, input.sessionId));

        return {
          success: true,
          history,
        };
      } catch (error) {
        console.error("Failed to get history:", error);
        throw error;
      }
    }),
});
