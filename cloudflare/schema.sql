CREATE TABLE IF NOT EXISTS invites (
  id TEXT PRIMARY KEY,
  campaign_name TEXT NOT NULL,
  invite_hash TEXT NOT NULL,
  owner_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  invite_id TEXT NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  character_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected')),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS submissions_invite_status_created
  ON submissions(invite_id,status,created_at DESC);