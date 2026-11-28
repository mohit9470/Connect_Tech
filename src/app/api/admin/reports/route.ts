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
    const page = Number.parseInt(searchParams.get("page") || "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") || "20", 10);

    const result = await reportService.getAdminReports(session.role, statusFilter, page, pageSize);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/reports Error:", error);
    return NextResponse.json({ error: "Failed to fetch reports." }, { status: 500 });
  }
}
