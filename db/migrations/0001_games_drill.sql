-- v2.0: arcade + daily drill. Additive and forward-compatible: every existing
-- row keeps its meaning; new columns default to "never played/drilled".
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS games_count integer NOT NULL DEFAULT 0;
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS drill_days integer NOT NULL DEFAULT 0;
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS drill_last_date date;
