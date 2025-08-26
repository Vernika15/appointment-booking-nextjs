import mongoose, { Schema, models, model } from "mongoose";

const AppointmentSchema = new Schema(
  {
    name: { type: String, required: true },
    date: { type: String, required: true },
    doctorId: { type: String, required: true },
    doctorName: { type: String, required: true },
    slot: { type: String, required: true },
    purpose: { type: String, required: true },
  },
  { timestamps: true }
);

AppointmentSchema.index({ doctorId: 1, date: 1, slot: 1 }, { unique: true });

export type AppointmentDoc = mongoose.InferSchemaType<typeof AppointmentSchema>;
export default (models as any).Appointment ||
  model("Appointment", AppointmentSchema);
