CREATE TABLE accounts (
  id TEXT NOT NULL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  pass TEXT NOT NULL,
  recovery TEXT NOT NULL,
  generation INTEGER NOT NULL DEFAULT 1,
  created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE sessions (
  digest TEXT NOT NULL PRIMARY KEY,
  account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  generation INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX sessions_by_user ON sessions(account);
--> statement-breakpoint
CREATE INDEX sessions_by_expiry ON sessions(expires);
--> statement-breakpoint
CREATE TABLE notebooks (
  account TEXT NOT NULL PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  body TEXT NOT NULL,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE limits (
  bucket TEXT NOT NULL PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX limits_by_expiry ON limits(expires);

