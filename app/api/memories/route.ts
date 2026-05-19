import { NextResponse } from "next/server";
import { getSql, ensureSchema, num, type MemoryWithUser } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseTags } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") || "feed";

  await ensureSchema();
  const sql = getSql();

  let rows: MemoryWithUser[];
  if (scope === "vault") {
    rows = (await sql`
      SELECT m.*, u.name AS user_name, u.avatar_url AS user_avatar,
             c.name AS circle_name
      FROM memories m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN circles c ON c.id = m.circle_id
      WHERE m.user_id = ${user.id} AND m.in_vault = true
      ORDER BY m.created_at DESC
    `) as MemoryWithUser[];
  } else {
    rows = (await sql`
      SELECT m.*, u.name AS user_name, u.avatar_url AS user_avatar,
             c.name AS circle_name
      FROM memories m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN circles c ON c.id = m.circle_id
      WHERE m.in_vault = false AND (
        m.user_id = ${user.id}
        OR m.circle_id IN (SELECT circle_id FROM circle_members WHERE user_id = ${user.id})
      )
      ORDER BY m.created_at DESC
      LIMIT 100
    `) as MemoryWithUser[];
  }

  const memories = rows.map((r) => ({ ...r, created_at: num(r.created_at) }));
  return NextResponse.json({ memories });
}

export async function POST(req: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const caption = (body.caption || "").toString().slice(0, 1000);
  const image_url = (body.image_url || "").toString();
  const tags = parseTags((body.tags || "").toString());
  const circle_id = body.circle_id ? Number(body.circle_id) : null;
  const album_id = body.album_id ? Number(body.album_id) : null;
  const in_vault = !!body.in_vault;

  if (!image_url) {
    return NextResponse.json({ error: "image_url required" }, { status: 400 });
  }

  await ensureSchema();
  const sql = getSql();

  const rows = (await sql`
    INSERT INTO memories (user_id, caption, image_url, tags, circle_id, album_id, in_vault, created_at)
    VALUES (${user.id}, ${caption}, ${image_url}, ${tags}, ${circle_id}, ${album_id}, ${in_vault}, ${Date.now()})
    RETURNING id
  `) as { id: number }[];

  return NextResponse.json({ ok: true, id: rows[0].id });
}
