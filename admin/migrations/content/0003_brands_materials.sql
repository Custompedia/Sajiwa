-- Brands & Materials: the brands, the pieces in the showroom, and the order of both. JSON shapes: shared/content.ts.
CREATE TABLE brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,                -- how projects and materials name the brand
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- the brand's name, for lists and search
  category TEXT NOT NULL,                   -- the draft's Indonesian category, for the list
  draft TEXT NOT NULL,                      -- BrandContent JSON
  published TEXT,                           -- BrandContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX brands_state ON brands(state);

CREATE TABLE materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,                -- printed on NFC stickers and QR codes
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian name, for lists and search
  brand TEXT NOT NULL,                      -- the draft's brand slug, '' for none
  draft TEXT NOT NULL,                      -- MaterialContent JSON
  published TEXT,                           -- MaterialContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX materials_state ON materials(state);

-- the order on the website: live as soon as it is saved. A row not named here comes last.
CREATE TABLE catalogue_order (
  kind TEXT PRIMARY KEY CHECK (kind IN ('brand', 'material')),
  ids TEXT NOT NULL                         -- JSON array of brands.id or materials.id
);

-- pages and previews once more, now without the list of allowed keys: the Worker checks those (pages.ts, preview.ts),
-- and SQLite can only change a CHECK by rebuilding the table. The rows are kept.
CREATE TABLE pages_new (
  key TEXT PRIMARY KEY,
  draft TEXT NOT NULL,
  published TEXT,
  dirty INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT
);
INSERT INTO pages_new (key, draft, published, dirty, updated_by, updated_at, published_at)
  SELECT key, draft, published, dirty, updated_by, updated_at, published_at FROM pages;
DROP TABLE pages;
ALTER TABLE pages_new RENAME TO pages;

CREATE TABLE previews_new (
  token TEXT PRIMARY KEY,
  kind TEXT NOT NULL,                       -- PreviewRecord.kind (shared/preview.ts)
  ref TEXT NOT NULL,                        -- the record's slug, or the page key
  content TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
INSERT INTO previews_new (token, kind, ref, content, expires_at)
  SELECT token, kind, ref, content, expires_at FROM previews;
DROP TABLE previews;
ALTER TABLE previews_new RENAME TO previews;
