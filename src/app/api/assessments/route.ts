import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const assessments = await assessmentService.getStudentAssessments();
    return NextResponse.json({ assessments }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Student Assessments Error:", error);
    return NextResponse.json({ error: "Failed to fetch assessments." }, { status: 500 });
  }
}
