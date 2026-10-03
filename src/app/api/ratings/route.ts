import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ratingService, RatingServiceError } from "@/lib/ratings/service";
import { createRatingSchema } from "@/lib/validation/ratings";

export async function POST(request: Request) {
  try {
    const sessionUser = await getSession();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validationResult = createRatingSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const rating = await ratingService.createRating(
      sessionUser.id,
      validationResult.data
    );

    return NextResponse.json(
      {
        message: "Peer feedback submitted successfully.",
        rating,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof RatingServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    console.error("POST /api/ratings Exception:", error);
    return NextResponse.json(
      { error: "Failed to submit rating. Please try again later." },
      { status: 500 }
    );
  }
}
