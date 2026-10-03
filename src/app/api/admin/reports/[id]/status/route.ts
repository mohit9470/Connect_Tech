import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { reportService, ReportServiceError } from "@/lib/reports/service";
import { updateReportStatusSchema } from "@/lib/validation/reports";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = updateReportStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updatedReport = await reportService.updateReportStatus(
      session.role,
      id,
      result.data.status
    );

    return NextResponse.json(
      { message: `Report status updated to ${result.data.status}.`, report: updatedReport },
      { status: 200 }
    );
  } catch (error: any) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/reports/[id]/status Error:", error);
    return NextResponse.json({ error: "Failed to update report status." }, { status: 500 });
  }
}
