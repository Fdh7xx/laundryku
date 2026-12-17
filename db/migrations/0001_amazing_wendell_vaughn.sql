CREATE TABLE "laundry_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"outlet_id" uuid NOT NULL,
	"name" text NOT NULL,
	"unit" text DEFAULT 'kg' NOT NULL,
	"price_per_unit" numeric(12, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outlets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"outlet_name" text DEFAULT 'Laundry Ku Outlet 1' NOT NULL,
	"address" text DEFAULT 'Jl. Raya Utama No. 45, Jakarta' NOT NULL,
	"phone_number" text DEFAULT '0812-3456-7890' NOT NULL,
	"bank_name" text DEFAULT 'BCA' NOT NULL,
	"bank_account_number" text DEFAULT '1234567890' NOT NULL,
	"bank_account_name" text DEFAULT 'Laundry Ku Store' NOT NULL,
	"qris_payload" text DEFAULT '00020101021226680016ID.CO.QRIS.WWW01189360091100000000000215ID102003847291053033605802ID5910LAUNDRY KU6007JAKARTA61051234562070703A016304' NOT NULL,
	"qris_image_url" text,
	"receipt_footer_message" text DEFAULT 'Terima kasih atas kepercayaan Anda! Simpan Struk Ini Untuk Pengambilan' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "outlet_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "financial_reports" ADD COLUMN "outlet_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "outlet_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "outlet_id" uuid;--> statement-breakpoint
ALTER TABLE "laundry_services" ADD CONSTRAINT "laundry_services_outlet_id_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_outlet_id_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_reports" ADD CONSTRAINT "financial_reports_outlet_id_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_outlet_id_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_outlet_id_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlets"("id") ON DELETE cascade ON UPDATE no action;