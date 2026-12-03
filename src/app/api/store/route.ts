import { NextRequest, NextResponse } from "next/server";
import { PanchayatDbState, readServerDb, writeServerDb } from "@/lib/serverStore";

export async function GET() {
  const db = readServerDb();
  return NextResponse.json(db);
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<PanchayatDbState>;
    const current = readServerDb();
    const updated: PanchayatDbState = {
      notices: body.notices ?? current.notices,
      works: body.works ?? current.works,
      grievances: body.grievances ?? current.grievances,
      certificates: body.certificates ?? current.certificates,
      meetings: body.meetings ?? current.meetings,
      notifications: body.notifications ?? current.notifications,
      gpOverrides: body.gpOverrides ?? current.gpOverrides,
    };
    writeServerDb(updated);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
