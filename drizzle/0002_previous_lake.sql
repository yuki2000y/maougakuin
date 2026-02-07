ALTER TABLE `multiplayer_sessions` ADD `thirdPlayerId` int;--> statement-breakpoint
ALTER TABLE `multiplayer_sessions` ADD `thirdPlayerReady` int DEFAULT 0 NOT NULL;