import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { updateQuestionSchema } from "@/lib/validation/assessments";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  const { id: questionId } = await params;

  try {
    const body = await request.json();
    const result = updateQuestionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await assessmentService.updateQuestion(session.role, questionId, result.data);

    return NextResponse.json(
      { message: "Question updated successfully.", question: updated },
      { status: 200 }
    );
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH Update Question Error:", error);
    return NextResponse.json({ error: "Failed to update question." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  const { id: questionId } = await params;

  try {
    const res = await assessmentService.deleteQuestion(session.role, questionId);
    return NextResponse.json(res, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("DELETE Question Error:", error);
    return NextResponse.json({ error: "Failed to delete question." }, { status: 500 });
  }
}
