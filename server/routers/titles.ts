import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { awardTitle, getUserTitles, setEquippedTitle, getEquippedTitle, initializeTitles } from "../db";

export const titlesRouter = router({
  // 称号マスターデータの初期化
  initialize: protectedProcedure.mutation(async () => {
    try {
      await initializeTitles();
      return { success: true };
    } catch (error) {
      console.error("[Titles Initialize Error]", error);
      return { success: false, error: "称号の初期化に失敗しました" };
    }
  }),

  // ユーザーが獲得した称号を取得
  getUserTitles: protectedProcedure.query(async ({ ctx }) => {
    try {
      const userTitles = await getUserTitles(ctx.user.id);
      return { success: true, titles: userTitles };
    } catch (error) {
      console.error("[Get User Titles Error]", error);
      return { success: false, titles: [] };
    }
  }),

  // 称号を獲得（内部用）
  awardTitle: protectedProcedure
    .input(z.object({ titleId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await awardTitle(ctx.user.id, input.titleId);
        return { success: true };
      } catch (error) {
        console.error("[Award Title Error]", error);
        return { success: false, error: "称号の獲得に失敗しました" };
      }
    }),

  // 装備する称号を変更
  setEquippedTitle: protectedProcedure
    .input(z.object({ titleId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await setEquippedTitle(ctx.user.id, input.titleId);
        return { success: true };
      } catch (error) {
        console.error("[Set Equipped Title Error]", error);
        return { success: false, error: "称号の装備に失敗しました" };
      }
    }),

  // 装備している称号を取得
  getEquippedTitle: protectedProcedure.query(async ({ ctx }) => {
    try {
      const equippedTitle = await getEquippedTitle(ctx.user.id);
      return { success: true, title: equippedTitle };
    } catch (error) {
      console.error("[Get Equipped Title Error]", error);
      return { success: false, title: null };
    }
  }),
});
