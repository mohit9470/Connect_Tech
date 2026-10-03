import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { adminService, AdminServiceError } from "@/lib/admin/service";
import { updateUserAccountStatusSchema } from "@/lib/validation/admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = updateUserAccountStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updatedUser = await adminService.updateUserAccountStatus(
      session.id,
      session.role,
      id,
      result.data.accountStatus
    );

    return NextResponse.json(
      { message: `User status updated to ${result.data.accountStatus}.`, user: updatedUser },
      { status: 200 }
    );
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/users/[id]/status Error:", error);
    return NextResponse.json({ error: "Failed to update account status." }, { status: 500 });
  }
}
