import { dbConnect } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import AppointmentForm from "@/components/AppointmentForm";
import AppointmentsTable from "@/components/AppointmentsTable";

export const dynamic = "force-dynamic";

export default async function Home() {
  await dbConnect();
  const data = await Appointment.find().sort({ createdAt: -1 }).lean();
  const count = data.length;

  return (
    <main>
      <div className="header-total">Total Appointments: {count}</div>
      <div className="grid">
        <div>
          <AppointmentForm />
        </div>
        <div>
          <AppointmentsTable data={JSON.parse(JSON.stringify(data))} />
        </div>
      </div>
    </main>
  );
}
