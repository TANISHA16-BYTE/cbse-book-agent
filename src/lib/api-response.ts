import { NextResponse } from "next/server";

export function apiError(message: string, status = 400) {
  return NextResponse.json(
    { success: false, error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
