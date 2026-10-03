import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { updateRequestStatusSchema } from "@/lib/validation/requests";
import { requestsService, RequestServiceError } from "@/lib/requests/service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const singleRequest = await requestsService.getRequestById(session.id, id);
    return NextResponse.json({ request: singleRequest }, { status: 200 });
  } catch (error: any) {
    if (error instanceof RequestServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Single Request Error:", error);
    return NextResponse.json({ error: "Failed to fetch guidance request." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const result = updateRequestStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed: Invalid request status target.", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updatedRequest = await requestsService.updateStatus(
      session.id,
      id,
      result.data.status
    );

    let message = `Guidance request status updated to ${result.data.status}.`;
    if (result.data.status === "ACCEPTED") {
      message = "Guidance request accepted! Session is now active.";
    } else if (result.data.status === "REJECTED") {
      message = "Guidance request rejected.";
    } else if (result.data.status === "COMPLETED") {
      message = "Guidance interaction marked as completed!";
    }

    return NextResponse.json(
      { message, request: updatedRequest },
      { status: 200 }
    );
  } catch (error: any) {
    if (error instanceof RequestServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH Update Request Status Error:", error);
    return NextResponse.json({ error: "Failed to update guidance request status." }, { status: 500 });
  }
}
