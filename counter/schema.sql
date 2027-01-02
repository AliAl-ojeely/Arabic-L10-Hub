CREATE TABLE IF NOT EXISTS mediafire_clicks (
  slug TEXT PRIMARY KEY,
  clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0)
);
