"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Doctor = { id: string; name: string };

export default function AppointmentForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<string[]>([]);

  const [form, setForm] = useState({
    name: "",
    date: "",
    doctorId: "",
    doctorName: "",
    slot: "",
    purpose: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/doctors");
      setDoctors(await res.json());
    })();
  }, []);

  useEffect(() => {
    async function loadSlots() {
      if (!form.doctorId || !form.date) {
        setSlots([]);
        update("slot", "");
        return;
      }
      const res = await fetch(
        `/api/slots?doctorId=${form.doctorId}&date=${form.date}`
      );
      const data = await res.json();
      setSlots(data.available || []);
      if (form.slot && !(data.available || []).includes(form.slot))
        update("slot", "");
    }
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.doctorId, form.date]);

  useEffect(() => {
    const d = doctors.find((d) => d.id === form.doctorId);
    update("doctorName", d?.name || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.doctorId, doctors]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert("Failed to create: " + (j?.error || res.statusText));
      return;
    }
    startTransition(() => router.refresh());
    setForm({
      name: "",
      date: "",
      doctorId: "",
      doctorName: "",
      slot: "",
      purpose: "",
    });
    setSlots([]);
  }

  return (
    <div className="card panel-card">
      <h2>📝 Appointment Form</h2>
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
            placeholder="dd/mm/yyyy"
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
            disabled={!slots.length}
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
            {isPending ? "Booking..." : "Book Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}
