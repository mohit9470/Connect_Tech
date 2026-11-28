import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { reportService, ReportServiceError } from "@/lib/reports/service";
import { bulkUpdateReportStatusSchema } from "@/lib/validation/reports";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = bulkUpdateReportStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const outcome = await reportService.updateReportStatuses(
      session.role,
      result.data.reportIds,
      result.data.status,
    );

    return NextResponse.json(
      {
        message: `${outcome.count} report${outcome.count === 1 ? "" : "s"} marked ${result.data.status.toLowerCase()}.`,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/admin/reports/bulk-status Error:", error);
    return NextResponse.json({ error: "Failed to update reports." }, { status: 500 });
  }
}
