CREATE TABLE `campaigns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`product_id` integer,
	`goal` text DEFAULT 'mensagens' NOT NULL,
	`city` text,
	`radius_km` integer DEFAULT 15 NOT NULL,
	`age_min` integer DEFAULT 18 NOT NULL,
	`age_max` integer DEFAULT 65 NOT NULL,
	`interests` text,
	`daily_budget_cents` integer DEFAULT 0 NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`spent_cents` integer,
	`reach` integer,
	`results` integer,
	`caption` text,
	`notes` text,
	`expense_id` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`expense_id`) REFERENCES `expenses`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `campaigns_start_idx` ON `campaigns` (`start_date`);--> statement-breakpoint
ALTER TABLE `sales` ADD `campaign_id` integer REFERENCES campaigns(id) ON DELETE set null;--> statement-breakpoint
CREATE INDEX `sales_campaign_idx` ON `sales` (`campaign_id`);