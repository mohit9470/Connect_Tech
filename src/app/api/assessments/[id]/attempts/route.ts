import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { submitAttemptSchema } from "@/lib/validation/assessments";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: assessmentId } = await params;

  try {
    const body = await request.json();
    const result = submitAttemptSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // 100% Server-side scoring engine call (ignores client score / role)
    const resultSummary = await assessmentService.submitAttempt(
      session.id,
      assessmentId,
      result.data.answers
    );

    return NextResponse.json(
      {
        message: "Assessment attempt submitted successfully.",
        result: resultSummary,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST Submit Assessment Attempt Error:", error);
    return NextResponse.json({ error: "Failed to submit assessment attempt." }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const attempts = await assessmentService.getStudentAttemptHistory(session.id);
    return NextResponse.json({ attempts }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Student Attempts Error:", error);
    return NextResponse.json({ error: "Failed to fetch attempt history." }, { status: 500 });
  }
}
