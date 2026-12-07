CREATE TABLE workspace_sessions (session_id TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('company','candidate')));
