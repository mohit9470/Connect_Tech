import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { adminService, AdminServiceError } from "@/lib/admin/service";
import { adminCreateSkillSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const skills = await adminService.getAdminSkills(session.role);
    return NextResponse.json({ skills }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/skills Error:", error);
    return NextResponse.json({ error: "Failed to fetch skills." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = adminCreateSkillSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const skill = await adminService.createSkill(session.role, result.data);

    return NextResponse.json(
      { message: "Skill created successfully.", skill },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/admin/skills Error:", error);
    return NextResponse.json({ error: "Failed to create skill." }, { status: 500 });
  }
}
