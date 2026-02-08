import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, titles, userTitles, singleplayerGameState } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// 称号関連のクエリ
export async function initializeTitles() {
  const db = await getDb();
  if (!db) return;

  const titlesList = [
    { titleId: "hero_of_destiny", titleName: "運命の勇者", description: "主要なシーンに到達した", rarity: "rare" as const },
    { titleId: "creator_of_magic", titleName: "創造の魔術師", description: "創造の力を使いこなした", rarity: "epic" as const },
    { titleId: "demon_king_left_arm", titleName: "魔王の左腕", description: "魔王学院での地位を確立した", rarity: "legendary" as const },
    { titleId: "ancient_demon", titleName: "古代の魔族", description: "古代種の力を発動させた", rarity: "epic" as const },
    { titleId: "scholar_of_magic", titleName: "魔法の学者", description: "多くのシーンを探索した", rarity: "uncommon" as const },
    { titleId: "explorer", titleName: "探検家", description: "様々な場所を訪れた", rarity: "common" as const },
    { titleId: "wise_one", titleName: "賢者", description: "複数の選択肢を慎重に選んだ", rarity: "rare" as const },
    { titleId: "demon_slayer", titleName: "魔族狩り", description: "困難な選択肢を選び続けた", rarity: "rare" as const },
    { titleId: "bond_maker", titleName: "絆の架け橋", description: "多くのキャラクターと関係を築いた", rarity: "uncommon" as const },
    { titleId: "legend", titleName: "伝説", description: "全ての称号を獲得した", rarity: "legendary" as const },
  ];

  for (const title of titlesList) {
    try {
      const existing = await db.select().from(titles).where(eq(titles.titleId, title.titleId)).limit(1);
      if (existing.length === 0) {
        await db.insert(titles).values(title);
      }
    } catch (error) {
      console.error(`[Database] Failed to initialize title ${title.titleId}:`, error);
    }
  }
}

export async function awardTitle(userId: number, titleId: string) {
  const db = await getDb();
  if (!db) return;

  try {
    const existing = await db
      .select()
      .from(userTitles)
      .where(and(eq(userTitles.userId, userId), eq(userTitles.titleId, titleId)))
      .limit(1);
    
    if (existing.length === 0) {
      await db.insert(userTitles).values({ userId, titleId });
    }
  } catch (error) {
    console.error(`[Database] Failed to award title:`, error);
  }
}

export async function getUserTitles(userId: number) {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db.select().from(userTitles).where(eq(userTitles.userId, userId));
  } catch (error) {
    console.error(`[Database] Failed to get user titles:`, error);
    return [];
  }
}

export async function setEquippedTitle(userId: number, titleId: string) {
  const db = await getDb();
  if (!db) return;

  try {
    await db
      .update(userTitles)
      .set({ equippedTitle: titleId })
      .where(and(eq(userTitles.userId, userId), eq(userTitles.titleId, titleId)));
  } catch (error) {
    console.error(`[Database] Failed to set equipped title:`, error);
  }
}

export async function getEquippedTitle(userId: number) {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(userTitles)
      .where(and(eq(userTitles.userId, userId), eq(userTitles.equippedTitle, userTitles.titleId)))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error(`[Database] Failed to get equipped title:`, error);
    return null;
  }
}

export async function createOrUpdateSingleplayerGameState(userId: number, gameState: any) {
  const db = await getDb();
  if (!db) return;

  try {
    const existing = await db
      .select()
      .from(singleplayerGameState)
      .where(eq(singleplayerGameState.userId, userId))
      .limit(1);
    
    if (existing.length > 0) {
      await db
        .update(singleplayerGameState)
        .set({
          ...gameState,
          updatedAt: new Date(),
        })
        .where(eq(singleplayerGameState.userId, userId));
    } else {
      await db.insert(singleplayerGameState).values({
        userId,
        ...gameState,
      });
    }
  } catch (error) {
    console.error(`[Database] Failed to create/update singleplayer game state:`, error);
  }
}

export async function getSingleplayerGameState(userId: number) {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(singleplayerGameState)
      .where(eq(singleplayerGameState.userId, userId))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error(`[Database] Failed to get singleplayer game state:`, error);
    return null;
  }
}

// TODO: add feature queries here as your schema grows.
