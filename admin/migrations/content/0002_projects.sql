-- Projects (halaman Proyek): the projects, their order per brand, and the page's settings. JSON shapes: shared/content.ts.
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian name, for lists and search
  brands TEXT NOT NULL,                     -- the draft's brand keys as a JSON array, for the list and its order
  draft TEXT NOT NULL,                      -- ProjectContent JSON
  published TEXT,                           -- ProjectContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX projects_state ON projects(state);

-- the order of the projects in each brand's chapter: live as soon as it is saved. A project not named here comes last.
CREATE TABLE project_order (
  brand TEXT PRIMARY KEY,
  ids TEXT NOT NULL                         -- JSON array of projects.id
);

-- SQLite cannot change a CHECK: the two tables below are rebuilt with one more allowed value, their rows kept
CREATE TABLE pages_new (
  key TEXT PRIMARY KEY CHECK (key IN ('careers', 'events', 'projects')),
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
  kind TEXT NOT NULL CHECK (kind IN ('event', 'role', 'project', 'page')),
  ref TEXT NOT NULL,                        -- the event, role or project slug, or the page key
  content TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
INSERT INTO previews_new (token, kind, ref, content, expires_at)
  SELECT token, kind, ref, content, expires_at FROM previews;
DROP TABLE previews;
ALTER TABLE previews_new RENAME TO previews;
