CREATE TABLE "card_designs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"layout" text NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"bg" text NOT NULL,
	"accent" text NOT NULL,
	"intro" text NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
