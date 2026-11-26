CREATE TABLE users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL
);
-- #[toasty::breakpoint]
CREATE TABLE lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id)
);
-- #[toasty::breakpoint]
CREATE TABLE tasks (
    id TEXT PRIMARY KEY NOT NULL,
    list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT
);
-- #[toasty::breakpoint]
CREATE TABLE refresh_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL
);
-- #[toasty::breakpoint]
CREATE INDEX lists_owner_name_id_idx ON lists(owner_id, name, id);
-- #[toasty::breakpoint]
CREATE INDEX tasks_list_name_id_idx ON tasks(list_id, name, id);
-- #[toasty::breakpoint]
CREATE INDEX refresh_sessions_expiry_idx ON refresh_sessions(expires_at);
-- #[toasty::breakpoint]
CREATE INDEX refresh_sessions_user_id_idx ON refresh_sessions(user_id);
