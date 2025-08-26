import { NextResponse } from "next/server";
import { getDoctors } from "@/lib/data/clinic";
export async function GET() {
  return NextResponse.json(getDoctors());
}
