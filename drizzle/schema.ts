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