import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import { getSlots12hForDoctor } from "@/lib/data/clinic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const doctorId = searchParams.get("doctorId") || "";
  const date = searchParams.get("date") || "";
  if (!doctorId || !date) {
    return NextResponse.json(
      { error: "doctorId and date are required" },
      { status: 400 }
    );
  }
  await dbConnect();
  const booked = await Appointment.find({ doctorId, date })
    .select("slot")
    .lean();
  const bookedSet = new Set((booked || []).map((b: any) => b.slot));
  const candidates = getSlots12hForDoctor(doctorId);
  const available = candidates.filter((s) => !bookedSet.has(s));
  return NextResponse.json({
    date,
    doctorId,
    available,
    booked: [...bookedSet],
  });
}
