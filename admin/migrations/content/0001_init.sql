-- sajiwa-content: events (Talks & Events), roles (Careers) and the settings of the Events and Careers pages.
-- `draft` is what the editor works on; `published` is the snapshot the website shows. Editing something live changes
-- nothing on the website until it is published again. JSON shapes: shared/content.ts.
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian title, for lists and search
  starts_at TEXT NOT NULL,                  -- ISO 8601 with offset, for the list's order
  draft TEXT NOT NULL,                      -- EventContent JSON
  published TEXT,                           -- EventContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,         -- the draft differs from what is published
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX events_state ON events(state, starts_at);

CREATE TABLE roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian title, for lists and search
  posted TEXT NOT NULL,                     -- YYYY-MM-DD, newest first on the website
  draft TEXT NOT NULL,                      -- RoleContent JSON
  published TEXT,
  dirty INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX roles_state ON roles(state, posted);

-- one settings document per website page, with its own draft and published copy (no trash)
CREATE TABLE pages (
  key TEXT PRIMARY KEY CHECK (key IN ('careers', 'events')),
  draft TEXT NOT NULL,
  published TEXT,
  dirty INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT
);

-- bumped on every publish / take down, so the website's cache key changes
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO meta (key, value) VALUES ('version', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- a draft shown on the website through a link that expires after an hour (the Preview button)
CREATE TABLE previews (
  token TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('event', 'role', 'page')),
  ref TEXT NOT NULL,                        -- the event or role slug, or the page key
  content TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
