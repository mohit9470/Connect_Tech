import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createRequestSchema } from "@/lib/validation/requests";
import { requestsService, RequestServiceError } from "@/lib/requests/service";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as "sent" | "received" | "all" | undefined;

  try {
    const requests = await requestsService.getUserRequests(session.id, type || "all");
    return NextResponse.json({ requests }, { status: 200 });
  } catch (error: any) {
    if (error instanceof RequestServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("GET Requests Error:", error);
    return NextResponse.json({ error: "Failed to fetch guidance requests." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized: Please log in to send guidance requests." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = createRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const createdRequest = await requestsService.createRequest(session.id, result.data);

    return NextResponse.json(
      { message: "Guidance request sent successfully.", request: createdRequest },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof RequestServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST Create Request Error:", error);
    return NextResponse.json({ error: "Failed to create guidance request." }, { status: 500 });
  }
}
