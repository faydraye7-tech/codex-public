CREATE TABLE `study_days` (
	`record_key` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`content` text NOT NULL,
	`revision` integer NOT NULL
);
