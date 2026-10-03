import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createAssessmentSchema } from "@/lib/validation/assessments";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  try {
    const assessments = await assessmentService.getAdminAssessments(session.role);
    return NextResponse.json({ assessments }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Admin Assessments Error:", error);
    return NextResponse.json({ error: "Failed to fetch admin assessments." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const result = createAssessmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const created = await assessmentService.createAssessment(session.role, result.data);

    return NextResponse.json(
      { message: "Assessment created successfully.", assessment: created },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST Create Admin Assessment Error:", error);
    return NextResponse.json({ error: "Failed to create assessment." }, { status: 500 });
  }
}
