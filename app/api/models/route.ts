import { NextResponse } from "next/server";
import { fetchFreeModels } from "@/features/model-picker/service";

export async function GET() {
  const models = await fetchFreeModels();
  return NextResponse.json({ models });
}