import { NextResponse } from "next/server";
import { readRuntimeSettings } from "@/lib/settings";

export async function GET() {
  const runtime = await readRuntimeSettings();

  return NextResponse.json(runtime);
}