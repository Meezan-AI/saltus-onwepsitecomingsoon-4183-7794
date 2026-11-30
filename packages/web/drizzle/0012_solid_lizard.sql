CREATE TABLE `quote_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_number` text NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`company` text,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`whatsapp` text,
	`product_id` integer,
	`subject` text NOT NULL,
	`quantity` text,
	`event_date` text,
	`delivery_location` text,
	`required_by` text,
	`customization_details` text,
	`notes` text,
	`file_keys` text DEFAULT '[]' NOT NULL,
	`preferred_lang` text DEFAULT 'en' NOT NULL,
	`consent` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`internal_notes` text,
	`assigned_supplier_id` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`assigned_supplier_id`) REFERENCES `suppliers`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `quote_requests_request_number_unique` ON `quote_requests` (`request_number`);--> statement-breakpoint
CREATE TABLE `store_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `categories` ADD `description_en` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `description_ar` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `image_key` text;--> statement-breakpoint
ALTER TABLE `products` ADD `status` text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `is_official` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `short_desc_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `short_desc_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `video_url` text;--> statement-breakpoint
ALTER TABLE `products` ADD `moq` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `stock_status` text;--> statement-breakpoint
ALTER TABLE `products` ADD `production_time_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `production_time_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `delivery_time_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `delivery_time_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `is_customizable` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `dimensions` text;--> statement-breakpoint
ALTER TABLE `products` ADD `weight` text;--> statement-breakpoint
ALTER TABLE `products` ADD `material_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `material_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `colors_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `colors_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `sizes_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `sizes_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `starting_price_cents` integer;--> statement-breakpoint
ALTER TABLE `products` ADD `related_product_ids` text;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_title_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_title_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_desc_en` text;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_desc_ar` text;--> statement-breakpoint
ALTER TABLE `products` ADD `internal_notes` text;--> statement-breakpoint
UPDATE `products` SET `status` = CASE WHEN `is_active` = 1 THEN 'demo' ELSE 'archived' END;--> statement-breakpoint
INSERT OR IGNORE INTO `categories` (`name_en`, `name_ar`, `slug`, `sort_order`, `created_at`) VALUES ('Event Services', 'خدمات الفعاليات', 'event-services', 4, strftime('%s','now'));--> statement-breakpoint
UPDATE `categories` SET `description_en` = 'Podiums, display screens, exhibition booths and other equipment for conferences and exhibitions.', `description_ar` = 'منصات وشاشات عرض وأجنحة معارض ومعدات أخرى للمؤتمرات والمعارض.' WHERE `slug` = 'conference-equipment';--> statement-breakpoint
UPDATE `categories` SET `description_en` = 'Roll-up banners, brochures, flex banners and other printed marketing materials.', `description_ar` = 'رول أب وبروشورات وبانرات فليكس ومطبوعات تسويقية أخرى.' WHERE `slug` = 'printing';--> statement-breakpoint
UPDATE `categories` SET `description_en` = 'Branded pens, mugs and other promotional gifts for your clients, guests and team.', `description_ar` = 'أقلام وأكواب وهدايا دعائية أخرى بهويتك لعملائك وضيوفك وفريقك.' WHERE `slug` = 'gifts';--> statement-breakpoint
UPDATE `categories` SET `description_en` = 'Printed flags and branded apparel such as embroidered polo shirts.', `description_ar` = 'أعلام مطبوعة وملابس بهوية الشركة مثل قمصان البولو المطرزة.' WHERE `slug` = 'flags-apparel';--> statement-breakpoint
UPDATE `categories` SET `description_en` = 'Planning and set-up support for your event. Tell us what you need and Saltus ONE will prepare a quotation.', `description_ar` = 'دعم التخطيط والتجهيز لفعاليتك. أخبرنا بما تحتاجه وسيجهّز فريق Saltus ONE عرض سعر.' WHERE `slug` = 'event-services';--> statement-breakpoint
INSERT OR IGNORE INTO `store_settings` (`key`, `value`, `updated_at`) VALUES ('hide_demo_products', 'false', strftime('%s','now'));
