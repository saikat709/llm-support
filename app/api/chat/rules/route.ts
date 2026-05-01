import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  try {
    const rules = await prisma.rule.findMany({
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      dos: rules.filter((r) => r.type === "DO"),
      donts: rules.filter((r) => r.type === "DONT"),
    });
  } catch (error) {
    console.error("Error fetching rules:", error);
    return NextResponse.json(
      { dos: [], donts: [] },
      { status: 500 }
    );
  }
}
