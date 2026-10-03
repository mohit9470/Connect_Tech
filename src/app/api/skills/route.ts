import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ skills }, { status: 200 });
  } catch (error) {
    console.error("GET Skills Error:", error);
    return NextResponse.json({ error: "Failed to fetch skills catalog." }, { status: 500 });
  }
}
