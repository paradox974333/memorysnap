import { NextResponse } from "next/server";
import { getSql, ensureSchema, num, type Album } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSchema();
  const sql = getSql();

  const rows = (await sql`
    SELECT a.*,
           (SELECT COUNT(*) FROM memories m WHERE m.album_id = a.id) AS item_count
    FROM albums a
    WHERE a.owner_id = ${user.id}
    ORDER BY a.created_at DESC
  `) as Album[];

  const albums = rows.map((r) => ({
    ...r,
    created_at: num(r.created_at),
    item_count: num(r.item_count),
  }));
  return NextResponse.json({ albums });
}

export async function POST(req: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim().slice(0, 80);
  const cover_url = body.cover_url ? String(body.cover_url) : null;
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  await ensureSchema();
  const sql = getSql();

  const rows = (await sql`
    INSERT INTO albums (name, cover_url, owner_id, created_at)
    VALUES (${name}, ${cover_url}, ${user.id}, ${Date.now()})
    RETURNING id
  `) as { id: number }[];

  return NextResponse.json({ ok: true, id: rows[0].id });
}
