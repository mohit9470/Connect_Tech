import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { addUserSkillSchema } from "@/lib/validation/profile";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userSkills = await prisma.userSkill.findMany({
    where: { userId: session.id },
    include: { skill: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ userSkills }, { status: 200 });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = addUserSkillSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { skillId, proficiencyLevel, canTeach } = result.data;

    // Duplicate skill check
    const existing = await prisma.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId: session.id,
          skillId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already added this skill to your profile." },
        { status: 409 }
      );
    }

    const newUserSkill = await prisma.userSkill.create({
      data: {
        userId: session.id,
        skillId,
        proficiencyLevel,
        canTeach,
      },
      include: {
        skill: true,
      },
    });

    return NextResponse.json(
      { message: "Skill added successfully", userSkill: newUserSkill },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add Skill Error:", error);
    return NextResponse.json({ error: "Failed to add skill." }, { status: 500 });
  }
}
