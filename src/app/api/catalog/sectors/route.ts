import { NextResponse } from "next/server";
import { SECTOR_ASSESSMENTS } from "@/lib/catalog/sector-assessments";

/** PopSkills sector assessments catalog (soft skills per industry). */
export async function GET() {
  return NextResponse.json({ sectors: SECTOR_ASSESSMENTS });
}
