CREATE TABLE `chunks` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`content` text NOT NULL,
	`position` integer NOT NULL,
	`metadata` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`github_url` text NOT NULL,
	`zread_url` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`summary` text,
	`raw_html` text NOT NULL,
	`markdown` text NOT NULL,
	`metadata` text,
	`content_checksum` text NOT NULL,
	`scraped_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_github_url_unique` ON `projects` (`github_url`);--> statement-breakpoint
CREATE INDEX `projects_scraped_at_idx` ON `projects` (`scraped_at`);--> statement-breakpoint
CREATE INDEX `chunks_project_id_idx` ON `chunks` (`project_id`);
