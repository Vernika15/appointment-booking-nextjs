"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import EditAppointmentModal from "./EditAppointmentModal";

type Row = {
  _id: string;
  name: string;
  date: string;
  doctorId: string;
  doctorName: string;
  slot: string;
  purpose: string;
};

export default function AppointmentsTable({ data }: { data: Row[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Row | null>(null);

  async function remove(id: string) {
    if (!confirm("Delete this appointment?")) return;
    const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert("Failed to delete: " + (j?.error || res.statusText));
      return;
    }
    router.refresh();
  }
  function edit(row: Row) {
    setSelected(row);
    setOpen(true);
  }

  return (
    <div className="card panel-card">
      <h2>📅 Appointments Table</h2>
      {!data || data.length === 0 ? (
        <div className="muted">No appointments booked yet.</div>
      ) : (
        <div className="table-wrap">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Slot</th>
                  <th>Purpose</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((a) => (
                  <tr key={a._id}>
                    <td>{a.name}</td>
                    <td>{a.doctorName}</td>
                    <td>{a.date}</td>
                    <td>{a.slot}</td>
                    <td>{a.purpose}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => edit(a)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => remove(a._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <EditAppointmentModal
        open={open}
        onClose={() => setOpen(false)}
        row={selected}
      />
    </div>
  );
}
