"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Modal from "./Modal";

type Doctor = { id: string; name: string };
type Row = {
  _id: string;
  name: string;
  date: string;
  doctorId: string;
  doctorName: string;
  slot: string;
  purpose: string;
};

export default function EditAppointmentModal({
  open,
  onClose,
  row,
}: {
  open: boolean;
  onClose: () => void;
  row: Row | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<string[]>([]);
  const [form, setForm] = useState<Row | null>(row);

  useEffect(() => {
    setForm(row);
  }, [row]);
  function update<K extends keyof Row>(key: K, value: string) {
    if (!form) return;
    setForm((p: any) => ({ ...p, [key]: value }));
  }

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/doctors");
      setDoctors(await r.json());
    })();
  }, []);

  useEffect(() => {
    async function loadSlots() {
      if (!form?.doctorId || !form?.date) {
        setSlots([]);
        return;
      }
      const r = await fetch(
        `/api/slots?doctorId=${form.doctorId}&date=${form.date}`
      );
      const d = await r.json();
      const avail: string[] = d.available || [];
      if (form.slot && !avail.includes(form.slot)) avail.unshift(form.slot);
      setSlots(avail);
    }
    if (form) loadSlots();
  }, [form?.doctorId, form?.date]); // eslint-disable-line

  useEffect(() => {
    if (!form) return;
    const d = doctors.find((d) => d.id === form.doctorId);
    update("doctorName", d?.name || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form?.doctorId, doctors]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const res = await fetch(`/api/appointments/${form._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        date: form.date,
        doctorId: form.doctorId,
        doctorName: form.doctorName,
        slot: form.slot,
        purpose: form.purpose,
      }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert("Failed to update: " + (j?.error || res.statusText));
      return;
    }
    startTransition(() => router.refresh());
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose}>
      {!form ? null : (
        <>
          <div className="modal-header">
            <div className="modal-title">✏️ Edit Appointment</div>
            <div className="modal-x" onClick={onClose}>
              ✖
            </div>
          </div>
          <form onSubmit={onSubmit}>
            <div className="form-group">
              <label>Name:</label>
              <input
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Date:</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Doctor:</label>
              <select
                required
                value={form.doctorId}
                onChange={(e) => update("doctorId", e.target.value)}
              >
                <option value="">-- Select Doctor --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Slot:</label>
              <select
                required
                value={form.slot}
                onChange={(e) => update("slot", e.target.value)}
              >
                <option value="">
                  {slots.length
                    ? "-- Select Slot --"
                    : "-- Select Doctor & Date First --"}
                </option>
                {slots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Purpose:</label>
              <textarea
                required
                value={form.purpose}
                onChange={(e) => update("purpose", e.target.value)}
              />
            </div>
            <div className="form-group">
              <button
                className="btn btn-primary full"
                disabled={isPending}
                type="submit"
              >
                {isPending ? "Saving..." : "Update Appointment"}
              </button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
