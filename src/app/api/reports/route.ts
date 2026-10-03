import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { reportService, ReportServiceError } from "@/lib/reports/service";
import { createReportSchema } from "@/lib/validation/reports";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = createReportSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed.", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const report = await reportService.createReport(session.id, result.data);

    return NextResponse.json(
      { message: "Report submitted successfully. Our admin team will review it.", report },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof ReportServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/reports Exception:", error);
    return NextResponse.json(
      { error: "Failed to submit report. Please try again later." },
      { status: 500 }
    );
  }
}
