import { NextResponse } from "next/server";
import { syncUser } from "@/features/auth/sync-user";

export async function POST() {
  try {
    const user = await syncUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "No authenticated user" },
        { status: 401 }
      );
    }
    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Error syncing user to database:", error);
    return NextResponse.json(
      { success: false, message: "Database sync failed" },
      { status: 500 }
    );
  }
}