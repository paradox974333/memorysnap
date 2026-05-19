import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";
import { requireUser, hashPassword, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Set vault PIN
export async function POST(req: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const pin = String(body.pin || "");
  if (!/^\d{4,8}$/.test(pin)) {
    return NextResponse.json(
      { error: "PIN must be 4-8 digits" },
      { status: 400 }
    );
  }

  await ensureSchema();
  const sql = getSql();
  const hash = await hashPassword(pin);
  await sql`UPDATE users SET vault_pin_hash = ${hash} WHERE id = ${user.id}`;
  return NextResponse.json({ ok: true });
}

// Verify vault PIN to unlock
export async function PUT(req: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const pin = String(body.pin || "");
  if (!user.vault_pin_hash) {
    return NextResponse.json({ error: "No PIN set" }, { status: 400 });
  }
  const ok = await verifyPassword(pin, user.vault_pin_hash);
  if (!ok) {
    return NextResponse.json({ error: "Incorrect PIN" }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
