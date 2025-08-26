import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import { revalidatePath } from "next/cache";

export async function PUT(req: Request, ctx: any) {
  await dbConnect();
  const { id } = await ctx.params;
  const data = await req.json().catch(() => ({}));
  try {
    await Appointment.findByIdAndUpdate(id, data, { runValidators: true });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "Slot already booked for this doctor and date." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || "Update failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(_req: Request, ctx: any) {
  await dbConnect();
  const { id } = await ctx.params;
  await Appointment.findByIdAndDelete(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
