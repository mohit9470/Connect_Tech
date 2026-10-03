import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { updateUserSkillSchema } from "@/lib/validation/profile";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Ownership check
  const existingSkill = await prisma.userSkill.findUnique({
    where: { id },
  });

  if (!existingSkill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  if (existingSkill.userId !== session.id) {
    return NextResponse.json(
      { error: "Forbidden: You can only edit skills on your own profile." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const result = updateUserSkillSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { proficiencyLevel, canTeach } = result.data;

    const updatedSkill = await prisma.userSkill.update({
      where: { id },
      data: { proficiencyLevel, canTeach },
      include: { skill: true },
    });

    return NextResponse.json({ message: "Skill updated successfully", userSkill: updatedSkill }, { status: 200 });
  } catch (error) {
    console.error("Update User Skill Error:", error);
    return NextResponse.json({ error: "Failed to update skill." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Ownership check
  const existingSkill = await prisma.userSkill.findUnique({
    where: { id },
  });

  if (!existingSkill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  if (existingSkill.userId !== session.id) {
    return NextResponse.json(
      { error: "Forbidden: You can only remove skills from your own profile." },
      { status: 403 }
    );
  }

  try {
    await prisma.userSkill.delete({ where: { id } });
    return NextResponse.json({ message: "Skill removed from profile" }, { status: 200 });
  } catch (error) {
    console.error("Delete Skill Error:", error);
    return NextResponse.json({ error: "Failed to remove skill." }, { status: 500 });
  }
}
