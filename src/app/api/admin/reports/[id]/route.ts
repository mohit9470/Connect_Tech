import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { reportService, ReportServiceError } from "@/lib/reports/service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const report = await reportService.getAdminReportById(session.role, id);

    return NextResponse.json({ report }, { status: 200 });
  } catch (error: any) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/reports/[id] Error:", error);
    return NextResponse.json({ error: "Failed to fetch report detail." }, { status: 500 });
  }
}
