import { NextResponse } from "next/server";
import { Prisma, ProficiencyLevel } from "@prisma/client";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);

    const query = searchParams.get("q")?.trim().toLowerCase() || "";
    const skillId = searchParams.get("skillId") || "";
    const proficiency = searchParams.get("proficiency") || "";
    const branch = searchParams.get("branch") || "";
    const year = searchParams.get("year") || "";
    const canTeachOnly = searchParams.get("canTeach") === "true";

    // Build Prisma where conditions
    const whereCondition: Prisma.UserWhereInput = {
      accountStatus: "ACTIVE",
    };

    // Filter out current user if logged in
    if (session?.id) {
      whereCondition.id = { not: session.id };
    }

    // Filter by Branch
    if (branch) {
      whereCondition.branch = branch;
    }

    // Filter by Year
    if (year) {
      whereCondition.year = year;
    }

    // Filter by UserSkills
    const userSkillWhere: Prisma.UserSkillWhereInput = {};

    if (skillId) {
      userSkillWhere.skillId = skillId;
    } else if (query) {
      userSkillWhere.skill = {
        name: { contains: query },
      };
    }

    if (proficiency) {
      userSkillWhere.proficiencyLevel = proficiency as ProficiencyLevel;
    }

    if (canTeachOnly) {
      userSkillWhere.canTeach = true;
    }

    // Apply userSkill filter if any userSkill query parameters exist
    if (Object.keys(userSkillWhere).length > 0) {
      whereCondition.skills = {
        some: userSkillWhere,
      };
    } else if (query) {
      // If query exists but no specific skill parameter, search in name, bio, or skill name
      whereCondition.OR = [
        { name: { contains: query } },
        { bio: { contains: query } },
        {
          skills: {
            some: {
              skill: {
                name: { contains: query },
              },
            },
          },
        },
      ];
    }

    // Fetch matching student mentors (Strict Section 8 Privacy Rules: select public fields only)
    const students = await prisma.user.findMany({
      where: whereCondition,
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
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Format output and compute average ratings
    const formattedStudents = students.map((s) => {
      let averageRating: number | null = null;
      if (s.receivedRatings.length > 0) {
        const total = s.receivedRatings.reduce((acc, r) => {
          return acc + (r.communicationScore + r.knowledgeScore + r.helpfulnessScore) / 3;
        }, 0);
        averageRating = Number((total / s.receivedRatings.length).toFixed(1));
      }

      return {
        id: s.id,
        name: s.name,
        branch: s.branch,
        year: s.year,
        bio: s.bio,
        profileImage: s.profileImage,
        verificationStatus: s.verificationStatus,
        skills: s.skills,
        averageRating,
        totalRatings: s.receivedRatings.length,
      };
    });

    return NextResponse.json(
      {
        students: formattedStudents,
        totalMatches: formattedStudents.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Skill Discovery Search Error:", error);
    return NextResponse.json({ error: "Failed to perform skill discovery search." }, { status: 500 });
  }
}
