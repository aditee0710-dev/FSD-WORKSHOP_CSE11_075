import { CalendarCheck } from 'lucide-react';
import PageShell from '../components/PageShell';

const attendanceHighlights = [
  {
    title: 'Daily Check-In & Check-Out',
    description: 'Record employee clock-in and clock-out timestamps cleanly.',
  },
  {
    title: 'Work Hours Summary',
    description: 'Track regular hours, late arrivals, and attendance trends.',
  },
  {
    title: 'Monthly Logs',
    description: 'Review historical attendance records by team or employee.',
  },
];

export default function AttendancePage() {
  return (
    <PageShell
      title="Attendance"
      subtitle="Daily attendance tracking, shift logs, and time records will be managed here."
      icon={CalendarCheck}
      highlights={attendanceHighlights}
    />
  );
}
