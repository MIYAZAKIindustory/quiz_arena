import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";

export async function POST(request: Request) {
  const { pin } = await request.json();
  const ok = repository.verifyPin(String(pin ?? ""));
  return NextResponse.json({ ok });
}
