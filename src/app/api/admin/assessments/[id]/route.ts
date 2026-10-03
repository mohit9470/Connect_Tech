import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { updateAssessmentSchema } from "@/lib/validation/assessments";
import { assessmentService, AssessmentServiceError } from "@/lib/assessments/service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const result = updateAssessmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await assessmentService.updateAssessment(session.role, id, result.data);

    return NextResponse.json(
      { message: "Assessment updated successfully.", assessment: updated },
      { status: 200 }
    );
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH Update Admin Assessment Error:", error);
    return NextResponse.json({ error: "Failed to update assessment." }, { status: 500 });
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

  const { id } = await params;

  try {
    const res = await assessmentService.deleteAssessment(session.role, id);
    return NextResponse.json(res, { status: 200 });
  } catch (error: any) {
    if (error instanceof AssessmentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("DELETE Admin Assessment Error:", error);
    return NextResponse.json({ error: "Failed to delete assessment." }, { status: 500 });
  }
}
