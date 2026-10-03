import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { adminService, AdminServiceError } from "@/lib/admin/service";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const metrics = await adminService.getDashboardMetrics(session.role);
    return NextResponse.json({ metrics }, { status: 200 });
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET /api/admin/metrics Error:", error);
    return NextResponse.json({ error: "Failed to fetch metrics." }, { status: 500 });
  }
}
