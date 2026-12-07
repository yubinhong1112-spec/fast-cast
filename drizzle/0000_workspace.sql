CREATE TABLE quests (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, data TEXT NOT NULL, listed INTEGER NOT NULL DEFAULT 0,
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX quests_owner ON quests(owner);
--> statement-breakpoint
CREATE TABLE applications (
 id TEXT PRIMARY KEY, quest TEXT NOT NULL, person TEXT NOT NULL, alias TEXT NOT NULL,
 answers TEXT NOT NULL, score INTEGER NOT NULL, review TEXT, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(quest,person)
);
--> statement-breakpoint
CREATE INDEX applications_person ON applications(person);
--> statement-breakpoint
CREATE TABLE inquiries (id TEXT PRIMARY KEY, person TEXT NOT NULL, contact TEXT NOT NULL, message TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
