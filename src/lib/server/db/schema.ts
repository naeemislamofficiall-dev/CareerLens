import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

// ---- Better Auth core tables (names and columns follow its default schema) ----
export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text("image"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export const session = pgTable(
	"session",
	{
		id: text("id").primaryKey(),
		expiresAt: timestamp("expires_at").notNull(),
		token: text("token").notNull().unique(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.$onUpdate(() => new Date())
			.notNull(),
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
	},
	(t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
	"account",
	{
		id: text("id").primaryKey(),
		accountId: text("account_id").notNull(),
		providerId: text("provider_id").notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		accessToken: text("access_token"),
		refreshToken: text("refresh_token"),
		idToken: text("id_token"),
		accessTokenExpiresAt: timestamp("access_token_expires_at"),
		refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
		scope: text("scope"),
		password: text("password"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
	"verification",
	{
		id: text("id").primaryKey(),
		identifier: text("identifier").notNull(),
		value: text("value").notNull(),
		expiresAt: timestamp("expires_at").notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---- CareerLens tables ----
// Reviewed CV snapshot. No raw PDF and no raw extracted text is stored.
export const cvProfile = pgTable(
	"cv_profile",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		sections: jsonb("sections").notNull(),
		confidence: jsonb("confidence"),
		parseQuality: text("parse_quality"),
		userCorrected: boolean("user_corrected").default(true).notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(t) => [index("cv_profile_owner_idx").on(t.ownerId, t.createdAt)],
);

export const analysis = pgTable(
	"analysis",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		cvProfileId: uuid("cv_profile_id")
			.notNull()
			.references(() => cvProfile.id, { onDelete: "cascade" }),
		status: text("status").notNull(),
		locale: text("locale").notNull().default("en"),
		title: text("title").notNull(),
		targetRole: text("target_role"),
		jdText: text("jd_text").notNull(),
		score: integer("score"),
		result: jsonb("result").notNull(),
		ai: jsonb("ai"),
		contentHash: text("content_hash"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(t) => [
		index("analysis_owner_idx").on(t.ownerId, t.createdAt),
		uniqueIndex("analysis_owner_hash_idx").on(t.ownerId, t.contentHash),
	],
);

// Salary benchmarks. Only rows with status "published" are shown to users.
export const salaryBenchmark = pgTable(
	"salary_benchmark",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		roleCode: text("role_code").notNull(),
		roleTitle: text("role_title").notNull(),
		seniority: text("seniority").notNull(),
		location: text("location").notNull(),
		employmentType: text("employment_type").notNull(),
		min: integer("min").notNull(),
		median: integer("median").notNull(),
		max: integer("max").notNull(),
		sampleSize: integer("sample_size").notNull(),
		sourceName: text("source_name").notNull(),
		sourceUrl: text("source_url"),
		collectedAt: text("collected_at").notNull(),
		methodology: text("methodology").notNull(),
		confidence: text("confidence").notNull(),
		isIllustrative: boolean("is_illustrative").notNull(),
		datasetVersion: text("dataset_version").notNull(),
		status: text("status").notNull().default("draft"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(t) => [
		uniqueIndex("salary_benchmark_key_idx").on(
			t.roleCode,
			t.seniority,
			t.location,
			t.employmentType,
			t.datasetVersion,
		),
	],
);
