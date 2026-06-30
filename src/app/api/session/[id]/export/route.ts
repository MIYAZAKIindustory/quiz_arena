import { NextResponse } from "next/server";
import { buildSessionExportCsv } from "@/lib/session-export";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const csv = buildSessionExportCsv(sessionId);

  if (!csv) {
    return NextResponse.json({ error: "セッションが見つかりません" }, { status: 404 });
  }

  const filename = `quiz-arena-${sessionId.slice(0, 8)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
