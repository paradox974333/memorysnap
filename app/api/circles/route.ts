import { NextResponse } from "next/server";
import { getSql, ensureSchema, num, type Circle } from "@/lib/db";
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
    SELECT c.*,
           (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS member_count,
           (SELECT COUNT(*) FROM memories m WHERE m.circle_id = c.id) AS memory_count
    FROM circles c
    WHERE c.owner_id = ${user.id}
       OR c.id IN (SELECT circle_id FROM circle_members WHERE user_id = ${user.id})
    ORDER BY c.created_at DESC
  `) as Circle[];

  const circles = rows.map((r) => ({
    ...r,
    created_at: num(r.created_at),
    member_count: num(r.member_count),
    memory_count: num(r.memory_count),
  }));
  return NextResponse.json({ circles });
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
  const description = String(body.description || "").slice(0, 280);
  const cover_url = body.cover_url ? String(body.cover_url) : null;
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  await ensureSchema();
  const sql = getSql();

  const rows = (await sql`
    INSERT INTO circles (name, description, cover_url, owner_id, created_at)
    VALUES (${name}, ${description}, ${cover_url}, ${user.id}, ${Date.now()})
    RETURNING id
  `) as { id: number }[];

  const circleId = rows[0].id;
  await sql`
    INSERT INTO circle_members (circle_id, user_id, joined_at)
    VALUES (${circleId}, ${user.id}, ${Date.now()})
  `;

  return NextResponse.json({ ok: true, id: circleId });
}
