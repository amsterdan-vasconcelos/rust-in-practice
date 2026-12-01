-- Também aceita bancos SQLite com o mesmo esquema da API já aplicado.
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS refresh_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS lists_owner_name_id_idx ON lists(owner_id, name, id);

CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);

CREATE INDEX IF NOT EXISTS refresh_sessions_expiry_idx ON refresh_sessions(expires_at);

CREATE INDEX IF NOT EXISTS refresh_sessions_user_id_idx ON refresh_sessions(user_id);

-- Verifique as colunas antes de registrar a migração para um banco existente.
SELECT id, name, email, password_hash FROM users LIMIT 0;
SELECT id, name, owner_id FROM lists LIMIT 0;
SELECT id, list_id, name, description FROM tasks LIMIT 0;
SELECT id, user_id, token_hash, expires_at FROM refresh_sessions LIMIT 0;
