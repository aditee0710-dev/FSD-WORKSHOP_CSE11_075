import { CalendarOff } from 'lucide-react';
import PageShell from '../components/PageShell';

const leaveHighlights = [
  {
    title: 'Leave Requests',
    description: 'Submit and review annual, sick, and personal leave requests.',
  },
  {
    title: 'Approval Workflow',
    description: 'Approve or reject pending time-off applications with notes.',
  },
  {
    title: 'Leave Balances',
    description: 'Track available leave days and policy allocations.',
  },
];

export default function LeavesPage() {
  return (
    <PageShell
      title="Leave Management"
      subtitle="Employee time-off requests, approval queues, and leave balances will be managed here."
      icon={CalendarOff}
      highlights={leaveHighlights}
    />
  );
}
