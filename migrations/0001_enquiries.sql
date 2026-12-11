-- Apply only to an installer-owned, private ENQUIRIES database. Never the hosted demo.
CREATE TABLE IF NOT EXISTS enquiries (
 id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
 phone TEXT, service TEXT, message TEXT NOT NULL, request_key TEXT NOT NULL UNIQUE, duplicate_key TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries(created_at);
