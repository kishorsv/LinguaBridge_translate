import { NextRequest, NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { currentUser, isAdminRole } from '@/lib/auth';

function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export async function GET(req: NextRequest) {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: 'Admin only' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'registrations';
  const db = readDB();

  let rows: string[][] = [];
  let filename = 'export.csv';

  if (type === 'registrations') {
    filename = 'registrations.csv';
    rows = [['Event', 'Event Type', 'Date', 'Student Name', 'Email', 'Department', 'Semester', 'Status', 'Registered At']];
    for (const r of db.registrations) {
      const ev = db.events.find((e) => e.id === r.eventId);
      const u = db.users.find((x) => x.id === r.userId);
      rows.push([
        csvCell(ev?.title), csvCell(ev?.type), csvCell(ev?.date), csvCell(u?.name), csvCell(u?.email),
        csvCell(u?.department), csvCell(u?.semester), csvCell(r.status), csvCell(r.createdAt),
      ]);
    }
  } else if (type === 'attendance') {
    filename = 'attendance.csv';
    rows = [['Event', 'Date', 'Student Name', 'Email', 'Department', 'Status', 'Marked At']];
    for (const a of db.attendance) {
      const ev = db.events.find((e) => e.id === a.eventId);
      const u = db.users.find((x) => x.id === a.userId);
      rows.push([
        csvCell(ev?.title), csvCell(ev?.date), csvCell(u?.name), csvCell(u?.email),
        csvCell(u?.department), csvCell(a.status), csvCell(a.createdAt),
      ]);
    }
  } else if (type === 'students') {
    filename = 'students.csv';
    rows = [['Name', 'Email', 'Department', 'Semester', 'Role', 'Points', 'Joined At']];
    for (const u of db.users) {
      const pts = db.points.filter((p) => p.userId === u.id).reduce((s, p) => s + p.points, 0);
      rows.push([csvCell(u.name), csvCell(u.email), csvCell(u.department), csvCell(u.semester), csvCell(u.role), String(pts), csvCell(u.createdAt)]);
    }
  } else if (type === 'leaderboard') {
    filename = 'leaderboard.csv';
    rows = [['Rank', 'Name', 'Department', 'Points', 'Badges']];
    const board = db.users
      .filter((u) => u.role === 'STUDENT')
      .map((u) => ({
        user: u,
        points: db.points.filter((p) => p.userId === u.id).reduce((s, p) => s + p.points, 0),
        badges: db.badges.filter((b) => b.userId === u.id),
      }))
      .sort((a, b) => b.points - a.points);
    board.forEach((r, i) => rows.push([String(i + 1), csvCell(r.user.name), csvCell(r.user.department), String(r.points), csvCell((r.badges as { name: string }[]).map((b) => b.name).join(', '))]));
  } else {
    return NextResponse.json({ error: 'Unknown export type' }, { status: 400 });
  }

  const csv = rows.map((r) => r.join(',')).join('\n');
  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
