-- Uploaded PDFs (the brands' e-catalogues), in the `sajiwa-media` bucket as media/{id}.pdf.
CREATE TABLE files (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_by TEXT,
  unused_since TEXT,                -- as in `media`: set and read by the weekly cleanup
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
