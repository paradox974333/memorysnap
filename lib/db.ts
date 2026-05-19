import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

declare global {
  // eslint-disable-next-line no-var
  var __ms_sql: NeonQueryFunction<false, false> | undefined;
  // eslint-disable-next-line no-var
  var __ms_schema: Promise<void> | undefined;
}

export function getSql(): NeonQueryFunction<false, false> {
  if (!global.__ms_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL env var is not set");
    global.__ms_sql = neon(url);
  }
  return global.__ms_sql;
}

async function _initSchema(): Promise<void> {
  const sql = getSql();
  await sql`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    vault_pin_hash TEXT,
    created_at BIGINT NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS circles (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    cover_url TEXT,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS circle_members (
    circle_id INTEGER NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at BIGINT NOT NULL,
    PRIMARY KEY (circle_id, user_id)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS albums (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    cover_url TEXT,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS memories (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    caption TEXT,
    image_url TEXT NOT NULL,
    tags TEXT,
    circle_id INTEGER REFERENCES circles(id) ON DELETE SET NULL,
    album_id INTEGER REFERENCES albums(id) ON DELETE SET NULL,
    in_vault BOOLEAN NOT NULL DEFAULT false,
    created_at BIGINT NOT NULL
  )`;
  await sql`CREATE INDEX IF NOT EXISTS idx_memories_user ON memories(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_memories_circle ON memories(circle_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_memories_album ON memories(album_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_memories_vault ON memories(in_vault)`;
}

export function ensureSchema(): Promise<void> {
  if (!global.__ms_schema) global.__ms_schema = _initSchema();
  return global.__ms_schema;
}

// Neon returns BIGINT as JS string. Helper to coerce to number for created_at fields.
export function num(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "bigint") return Number(v);
  if (typeof v === "string") return Number(v);
  return 0;
}

export type User = {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  avatar_url: string | null;
  vault_pin_hash: string | null;
  created_at: number;
};

export type Memory = {
  id: number;
  user_id: number;
  caption: string | null;
  image_url: string;
  tags: string | null;
  circle_id: number | null;
  album_id: number | null;
  in_vault: boolean;
  created_at: number;
};

export type MemoryWithUser = Memory & {
  user_name: string;
  user_avatar: string | null;
  circle_name: string | null;
};

export type Album = {
  id: number;
  name: string;
  cover_url: string | null;
  owner_id: number;
  created_at: number;
  item_count?: number;
};

export type Circle = {
  id: number;
  name: string;
  description: string | null;
  cover_url: string | null;
  owner_id: number;
  created_at: number;
  member_count?: number;
  memory_count?: number;
};
