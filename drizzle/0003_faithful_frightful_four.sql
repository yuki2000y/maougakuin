CREATE TABLE `singleplayer_game_state` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`characterName` varchar(100) NOT NULL,
	`characterRace` varchar(100) NOT NULL,
	`characterOrigin` varchar(100) NOT NULL,
	`initialLocation` varchar(100) NOT NULL,
	`initialSituation` text,
	`currentScene` int NOT NULL DEFAULT 0,
	`magicPower` int NOT NULL DEFAULT 10000,
	`maxMagicPower` int NOT NULL DEFAULT 10000,
	`location` varchar(100) NOT NULL DEFAULT '魔王学院',
	`chapter` int NOT NULL DEFAULT 1,
	`inventory` text,
	`relationships` text,
	`flags` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `singleplayer_game_state_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `titles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titleId` varchar(64) NOT NULL,
	`titleName` varchar(100) NOT NULL,
	`description` text,
	`icon` varchar(255),
	`rarity` enum('common','uncommon','rare','epic','legendary') NOT NULL DEFAULT 'common',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `titles_id` PRIMARY KEY(`id`),
	CONSTRAINT `titles_titleId_unique` UNIQUE(`titleId`)
);
--> statement-breakpoint
CREATE TABLE `user_titles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`titleId` varchar(64) NOT NULL,
	`equippedTitle` varchar(64),
	`acquiredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_titles_id` PRIMARY KEY(`id`)
);
