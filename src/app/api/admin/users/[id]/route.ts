import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { adminService, AdminServiceError } from "@/lib/admin/service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const user = await adminService.getAdminUserById(session.role, id);

    return NextResponse.json({ user }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/users/[id] Error:", error);
    return NextResponse.json({ error: "Failed to fetch user details." }, { status: 500 });
  }
}
