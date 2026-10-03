import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { reportService, ReportServiceError } from "@/lib/reports/service";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status") || undefined;

    const reports = await reportService.getAdminReports(session.role, statusFilter);
    return NextResponse.json({ reports }, { status: 200 });
  } catch (error: any) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/reports Error:", error);
    return NextResponse.json({ error: "Failed to fetch reports." }, { status: 500 });
  }
}
