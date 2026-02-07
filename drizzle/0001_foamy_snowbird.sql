CREATE TABLE `multiplayer_characters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`userId` int NOT NULL,
	`characterName` varchar(100) NOT NULL,
	`characterRace` varchar(100) NOT NULL,
	`characterOrigin` varchar(100) NOT NULL,
	`initialLocation` varchar(100) NOT NULL,
	`initialSituation` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `multiplayer_characters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `multiplayer_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionCode` varchar(8) NOT NULL,
	`hostUserId` int NOT NULL,
	`guestUserId` int,
	`status` enum('waiting','character_setup','ready','playing','finished') NOT NULL DEFAULT 'waiting',
	`hostReady` int NOT NULL DEFAULT 0,
	`guestReady` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`expiresAt` timestamp,
	CONSTRAINT `multiplayer_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `multiplayer_sessions_sessionCode_unique` UNIQUE(`sessionCode`)
);
--> statement-breakpoint
CREATE TABLE `multiplayer_story_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`userId` int NOT NULL,
	`action` text NOT NULL,
	`storyResponse` text,
	`location` varchar(100),
	`magicCost` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `multiplayer_story_history_id` PRIMARY KEY(`id`)
);
