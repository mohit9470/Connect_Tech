import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createQuestionSchema } from "@/lib/validation/assessments";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  const { id: assessmentId } = await params;

  try {
    const body = await request.json();
    const payload = { ...body, assessmentId };
    const result = createQuestionSchema.safeParse(payload);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const question = await assessmentService.addQuestion(session.role, assessmentId, result.data);

    return NextResponse.json(
      { message: "Question added successfully.", question },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST Add Question Error:", error);
    return NextResponse.json({ error: "Failed to add question to assessment." }, { status: 500 });
  }
}
