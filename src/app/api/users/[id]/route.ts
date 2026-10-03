import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        branch: true,
        year: true,
        bio: true,
        profileImage: true,
        verificationStatus: true,
        createdAt: true,
        skills: {
          select: {
            id: true,
            proficiencyLevel: true,
            canTeach: true,
            skill: {
              select: {
                id: true,
                name: true,
                category: true,
                description: true,
              },
            },
          },
        },
        receivedRatings: {
          select: {
            communicationScore: true,
            knowledgeScore: true,
            helpfulnessScore: true,
            comment: true,
            createdAt: true,
            reviewer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    // Calculate aggregate ratings
    let averageRating = null;
    let communicationAverage = null;
    let knowledgeAverage = null;
    let helpfulnessAverage = null;

    if (user.receivedRatings.length > 0) {
      const count = user.receivedRatings.length;
      const commSum = user.receivedRatings.reduce((sum, r) => sum + r.communicationScore, 0);
      const knowSum = user.receivedRatings.reduce((sum, r) => sum + r.knowledgeScore, 0);
      const helpSum = user.receivedRatings.reduce((sum, r) => sum + r.helpfulnessScore, 0);

      communicationAverage = Number((commSum / count).toFixed(1));
      knowledgeAverage = Number((knowSum / count).toFixed(1));
      helpfulnessAverage = Number((helpSum / count).toFixed(1));
      averageRating = Number(((communicationAverage + knowledgeAverage + helpfulnessAverage) / 3).toFixed(1));
    }

    return NextResponse.json(
      {
        user: {
          ...user,
          averageRating,
          communicationAverage,
          knowledgeAverage,
          helpfulnessAverage,
          totalRatings: user.receivedRatings.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Public User Profile Error:", error);
    return NextResponse.json({ error: "Failed to fetch student profile." }, { status: 500 });
  }
}
