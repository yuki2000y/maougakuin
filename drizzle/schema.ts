import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// マルチプレイセッション
export const multiplayerSessions = mysqlTable("multiplayer_sessions", {
  id: int("id").autoincrement().primaryKey(),
  sessionCode: varchar("sessionCode", { length: 8 }).notNull().unique(), // ホストが生成するコード
  hostUserId: int("hostUserId").notNull(),
  guestUserId: int("guestUserId"),
  thirdPlayerId: int("thirdPlayerId"), // 3番目のプレイヤー
  status: mysqlEnum("status", ["waiting", "character_setup", "ready", "playing", "finished"]).default("waiting").notNull(),
  hostReady: int("hostReady").default(0).notNull(), // 0 = false, 1 = true
  guestReady: int("guestReady").default(0).notNull(),
  thirdPlayerReady: int("thirdPlayerReady").default(0).notNull(), // 3番目のプレイヤーの準備状態
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  expiresAt: timestamp("expiresAt"), // セッション有効期限
});

export type MultiplayerSession = typeof multiplayerSessions.$inferSelect;
export type InsertMultiplayerSession = typeof multiplayerSessions.$inferInsert;

// キャラクター設定
export const multiplayerCharacters = mysqlTable("multiplayer_characters", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  userId: int("userId").notNull(),
  characterName: varchar("characterName", { length: 100 }).notNull(),
  characterRace: varchar("characterRace", { length: 100 }).notNull(),
  characterOrigin: varchar("characterOrigin", { length: 100 }).notNull(),
  initialLocation: varchar("initialLocation", { length: 100 }).notNull(),
  initialSituation: text("initialSituation"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MultiplayerCharacter = typeof multiplayerCharacters.$inferSelect;
export type InsertMultiplayerCharacter = typeof multiplayerCharacters.$inferInsert;

// マルチプレイストーリー履歴
export const multiplayerStoryHistory = mysqlTable("multiplayer_story_history", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  userId: int("userId").notNull(),
  action: text("action").notNull(),
  storyResponse: text("storyResponse"),
  location: varchar("location", { length: 100 }),
  magicCost: int("magicCost").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MultiplayerStoryHistory = typeof multiplayerStoryHistory.$inferSelect;
export type InsertMultiplayerStoryHistory = typeof multiplayerStoryHistory.$inferInsert;
// 称号マスターテーブル
export const titles = mysqlTable("titles", {
  id: int("id").autoincrement().primaryKey(),
  titleId: varchar("titleId", { length: 64 }).notNull().unique(), // 称号の一意識別子
  titleName: varchar("titleName", { length: 100 }).notNull(), // 表示名
  description: text("description"), // 説明
  icon: varchar("icon", { length: 255 }), // アイコンURL
  rarity: mysqlEnum("rarity", ["common", "uncommon", "rare", "epic", "legendary"]).default("common").notNull(), // レアリティ
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Title = typeof titles.$inferSelect;
export type InsertTitle = typeof titles.$inferInsert;

// ユーザーが獲得した称号
export const userTitles = mysqlTable("user_titles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  titleId: varchar("titleId", { length: 64 }).notNull(),
  equippedTitle: varchar("equippedTitle", { length: 64 }), // 現在装備している称号
  acquiredAt: timestamp("acquiredAt").defaultNow().notNull(),
});

export type UserTitle = typeof userTitles.$inferSelect;
export type InsertUserTitle = typeof userTitles.$inferInsert;

// シングルプレイゲーム状態
export const singleplayerGameState = mysqlTable("singleplayer_game_state", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  characterName: varchar("characterName", { length: 100 }).notNull(),
  characterRace: varchar("characterRace", { length: 100 }).notNull(),
  characterOrigin: varchar("characterOrigin", { length: 100 }).notNull(),
  initialLocation: varchar("initialLocation", { length: 100 }).notNull(),
  initialSituation: text("initialSituation"),
  currentScene: int("currentScene").default(0).notNull(),
  magicPower: int("magicPower").default(10000).notNull(),
  maxMagicPower: int("maxMagicPower").default(10000).notNull(),
  location: varchar("location", { length: 100 }).default("魔王学院").notNull(),
  chapter: int("chapter").default(1).notNull(),
  inventory: text("inventory"), // JSON配列として保存
  relationships: text("relationships"), // JSON オブジェクトとして保存
  flags: text("flags"), // JSON オブジェクトとして保存
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SingleplayerGameState = typeof singleplayerGameState.$inferSelect;
export type InsertSingleplayerGameState = typeof singleplayerGameState.$inferInsert;
