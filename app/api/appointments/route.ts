import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const CreateSchema = z.object({
  name: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD"),
  doctorId: z.string().min(1),
  doctorName: z.string().min(1),
  slot: z
    .string()
    .regex(/^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/, "use hh:mm AM/PM"),
  purpose: z.string().min(1),
});

export async function GET() {
  await dbConnect();
  const items = await Appointment.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  try {
    const body = CreateSchema.parse(await req.json());
    await dbConnect();
    await Appointment.create(body);
    revalidatePath("/");
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "Slot already booked for this doctor and date." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || "Invalid request" },
      { status: 400 }
    );
  }
}
