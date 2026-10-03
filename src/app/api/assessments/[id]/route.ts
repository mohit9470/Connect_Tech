import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const assessment = await assessmentService.getStudentAssessmentById(id);
    return NextResponse.json({ assessment }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Student Assessment Detail Error:", error);
    return NextResponse.json({ error: "Failed to fetch assessment." }, { status: 500 });
  }
}
