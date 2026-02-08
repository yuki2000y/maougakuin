import { awardTitle, getUserTitles } from "../db";

/**
 * ゲーム進行に基づいて称号を獲得するロジック
 */

export async function checkAndAwardTitles(
  userId: number,
  gameState: {
    currentScene?: number;
    magicPower?: number;
    location?: string;
    chapter?: number;
    inventory?: string[];
    relationships?: Record<string, number>;
    flags?: Record<string, any>;
  }
) {
  const userTitles = await getUserTitles(userId);
  const acquiredTitleIds = userTitles.map((t) => t.titleId);

  // 称号獲得条件のチェック
  const titleConditions = [
    {
      titleId: "hero_of_destiny",
      condition: () => (gameState.chapter ?? 0) >= 3,
      description: "第3章に到達",
    },
    {
      titleId: "creator_of_magic",
      condition: () => {
        const inventory = gameState.inventory || [];
        return inventory.some((item) => item.includes("創造"));
      },
      description: "創造の力を使った",
    },
    {
      titleId: "demon_king_left_arm",
      condition: () => (gameState.relationships?.["アノス"] ?? 0) >= 80,
      description: "アノスとの関係が深まった",
    },
    {
      titleId: "ancient_demon",
      condition: () => gameState.flags?.["ancient_power_activated"] === true,
      description: "古代種の力を発動させた",
    },
    {
      titleId: "scholar_of_magic",
      condition: () => (gameState.currentScene ?? 0) >= 10,
      description: "10以上のシーンを探索",
    },
    {
      titleId: "explorer",
      condition: () => (gameState.location ?? "").length > 0,
      description: "様々な場所を訪れた",
    },
    {
      titleId: "wise_one",
      condition: () => {
        const count = gameState.flags?.["careful_choices"];
        return typeof count === "number" && count >= 5;
      },
      description: "慎重な選択を5回以上した",
    },
    {
      titleId: "demon_slayer",
      condition: () => {
        const count = gameState.flags?.["difficult_choices"];
        return typeof count === "number" && count >= 5;
      },
      description: "困難な選択を5回以上した",
    },
    {
      titleId: "bond_maker",
      condition: () => {
        const relationships = gameState.relationships || {};
        const strongBonds = Object.values(relationships).filter((v) => v >= 50);
        return strongBonds.length >= 3;
      },
      description: "3人以上のキャラクターと関係を築いた",
    },
    {
      titleId: "legend",
      condition: () => userTitles.length >= 9,
      description: "全ての称号を獲得",
    },
  ];

  // 条件を満たした称号を獲得
  for (const titleCondition of titleConditions) {
    if (
      !acquiredTitleIds.includes(titleCondition.titleId) &&
      titleCondition.condition()
    ) {
      await awardTitle(userId, titleCondition.titleId);
      console.log(
        `[Title Award] User ${userId} acquired title: ${titleCondition.titleId} (${titleCondition.description})`
      );
    }
  }
}

/**
 * ゲーム進行中に特定のアクションに基づいて称号を獲得
 */
export async function checkActionBasedTitles(
  userId: number,
  action: string,
  gameState: any
) {
  const userTitles = await getUserTitles(userId);
  const acquiredTitleIds = userTitles.map((t) => t.titleId);

  // アクションに基づく称号獲得条件
  if (
    !acquiredTitleIds.includes("creator_of_magic") &&
    action.includes("創造")
  ) {
    await awardTitle(userId, "creator_of_magic");
    console.log(`[Title Award] User ${userId} acquired title: creator_of_magic`);
  }

  if (
    !acquiredTitleIds.includes("ancient_demon") &&
    action.includes("古代")
  ) {
    await awardTitle(userId, "ancient_demon");
    console.log(`[Title Award] User ${userId} acquired title: ancient_demon`);
  }

  if (
    !acquiredTitleIds.includes("explorer") &&
    action.includes("探索")
  ) {
    await awardTitle(userId, "explorer");
    console.log(`[Title Award] User ${userId} acquired title: explorer`);
  }
}
