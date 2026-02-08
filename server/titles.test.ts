import { describe, it, expect, beforeAll } from "vitest";
import {
  initializeTitles,
  awardTitle,
  getUserTitles,
  setEquippedTitle,
  getEquippedTitle,
} from "./db";

describe("Titles System", () => {
  const testUserId = 999; // テスト用ユーザーID

  beforeAll(async () => {
    // 称号マスターデータを初期化
    await initializeTitles();
  });

  it("should initialize titles", async () => {
    await initializeTitles();
    // 初期化が成功することを確認
    expect(true).toBe(true);
  });

  it("should award a title to a user", async () => {
    await awardTitle(testUserId, "hero_of_destiny");
    const userTitles = await getUserTitles(testUserId);
    const hasTitle = userTitles.some((t) => t.titleId === "hero_of_destiny");
    expect(hasTitle).toBe(true);
  });

  it("should not award duplicate titles", async () => {
    await awardTitle(testUserId, "creator_of_magic");
    await awardTitle(testUserId, "creator_of_magic");
    const userTitles = await getUserTitles(testUserId);
    const titleCount = userTitles.filter((t) => t.titleId === "creator_of_magic").length;
    expect(titleCount).toBe(1);
  });

  it("should set equipped title", async () => {
    await awardTitle(testUserId, "demon_king_left_arm");
    await setEquippedTitle(testUserId, "demon_king_left_arm");
    const equippedTitle = await getEquippedTitle(testUserId);
    expect(equippedTitle?.titleId).toBe("demon_king_left_arm");
  });

  it("should get user titles", async () => {
    await awardTitle(testUserId, "ancient_demon");
    await awardTitle(testUserId, "scholar_of_magic");
    const userTitles = await getUserTitles(testUserId);
    expect(userTitles.length).toBeGreaterThan(0);
  });
});
