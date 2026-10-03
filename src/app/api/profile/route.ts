import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { updateProfileSchema } from "@/lib/validation/profile";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      verificationStatus: true,
      branch: true,
      year: true,
      bio: true,
      profileImage: true,
      createdAt: true,
      updatedAt: true,
      skills: {
        include: {
          skill: true,
        },
      },
    },
  });

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ profile }, { status: 200 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = updateProfileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, branch, year, bio, profileImage } = result.data;

    const updatedUser = await prisma.user.update({
      where: { id: session.id },
      data: {
        name,
        branch,
        year,
        bio,
        profileImage,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        branch: true,
        year: true,
        bio: true,
        profileImage: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ message: "Profile updated successfully", profile: updatedUser }, { status: 200 });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
