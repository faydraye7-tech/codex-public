ALTER TABLE accounts ADD COLUMN verified INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN removal INTEGER;
--> statement-breakpoint
ALTER TABLE sessions ADD COLUMN device TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE sessions ADD COLUMN seen INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE sessions ADD COLUMN public_id TEXT;
--> statement-breakpoint
CREATE TABLE challenges (key TEXT PRIMARY KEY, proof TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE snapshots (account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, day TEXT NOT NULL, revision INTEGER NOT NULL, body TEXT NOT NULL, stamp INTEGER NOT NULL, PRIMARY KEY(account,day));
--> statement-breakpoint
CREATE TABLE shares (key TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, kind TEXT NOT NULL, payload TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX shares_by_account ON shares(account);
--> statement-breakpoint
CREATE TABLE providers (subject TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE);
--> statement-breakpoint
CREATE TABLE media (account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, id TEXT NOT NULL, size INTEGER NOT NULL, stamp INTEGER NOT NULL, PRIMARY KEY(account,id));
