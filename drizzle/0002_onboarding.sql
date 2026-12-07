CREATE TABLE onboarding (
 person TEXT PRIMARY KEY,
 role TEXT NOT NULL CHECK (role IN ('','company','candidate')),
 step INTEGER NOT NULL DEFAULT 0,
 status TEXT NOT NULL CHECK (status IN ('active','done','skipped'))
);
