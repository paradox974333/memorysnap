import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  const password = String(body.password || "");

  if (!email || !name || password.length < 6) {
    return NextResponse.json(
      { error: "Email, name and password (6+ chars) required" },
      { status: 400 }
    );
  }

  await ensureSchema();
  const sql = getSql();

  const existing = (await sql`SELECT id FROM users WHERE email = ${email}`) as {
    id: number;
  }[];
  if (existing.length > 0) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const hash = await hashPassword(password);
  const rows = (await sql`
    INSERT INTO users (email, name, password_hash, created_at)
    VALUES (${email}, ${name}, ${hash}, ${Date.now()})
    RETURNING id
  `) as { id: number }[];

  await createSession(rows[0].id);
  return NextResponse.json({ ok: true });
}
