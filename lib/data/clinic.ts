import { DOCTORS } from "./doctors";
import { BASE_SLOTS } from "./slots";

type Doctor = { id: string; name: string };

/** Returns the doctor list from TS module */
export function getDoctors(): Doctor[] {
  return DOCTORS;
}

/** Returns slots for a doctor (uses a single base set for all doctors) */
export function getSlots12hForDoctor(_doctorId: string): string[] {
  return BASE_SLOTS;
}
