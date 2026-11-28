import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { adminService, AdminServiceError } from "@/lib/admin/service";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || undefined;
    const roleFilter = searchParams.get("role") || undefined;
    const statusFilter = searchParams.get("status") || undefined;
    const page = Number.parseInt(searchParams.get("page") || "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") || "20", 10);

    const result = await adminService.getAdminUsers(
      session.role,
      query,
      roleFilter,
      statusFilter,
      page,
      pageSize
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/users Error:", error);
    return NextResponse.json({ error: "Failed to fetch users." }, { status: 500 });
  }
}
