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

        if (session.guestUserId) {
          throw new Error("Session is already full");
        }

        if (session.hostUserId === ctx.user.id) {
          throw new Error("Cannot join your own session");
        }

        // ゲストとして参加
        await db
          .update(multiplayerSessions)
          .set({
            guestUserId: ctx.user.id,
            status: "character_setup",
          })
          .where(eq(multiplayerSessions.id, session.id));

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

        // ホストまたはゲストのみアクセス可能
        if (
          session.hostUserId !== ctx.user.id &&
          session.guestUserId !== ctx.user.id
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

        if (!isHost && !isGuest) {
          throw new Error("Unauthorized");
        }

        const updateData: any = {};
        if (isHost) {
          updateData.hostReady = input.ready ? 1 : 0;
        } else {
          updateData.guestReady = input.ready ? 1 : 0;
        }

        // 両方が準備完了したかチェック
        const updatedSession = await db
          .update(multiplayerSessions)
          .set(updateData)
          .where(eq(multiplayerSessions.id, input.sessionId));

        // 両方が準備完了したらステータスを更新
        const updatedSessions = await db
          .select()
          .from(multiplayerSessions)
          .where(eq(multiplayerSessions.id, input.sessionId));

        const updated = updatedSessions[0];
        if (updated.hostReady && updated.guestReady) {
          await db
            .update(multiplayerSessions)
            .set({ status: "playing" })
            .where(eq(multiplayerSessions.id, input.sessionId));
        }

        return {
          success: true,
          bothReady: updated.hostReady && updated.guestReady,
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
