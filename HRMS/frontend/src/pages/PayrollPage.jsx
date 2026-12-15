import { Wallet } from 'lucide-react';
import PageShell from '../components/PageShell';

const payrollHighlights = [
  {
    title: 'Salary Structures',
    description: 'Configure base pay, allowances, and recurring deductions.',
  },
  {
    title: 'Monthly Pay Runs',
    description: 'Calculate monthly payouts aligned with attendance and leave.',
  },
  {
    title: 'Payslip Records',
    description: 'Generate and review historical compensation statements.',
  },
];

export default function PayrollPage() {
  return (
    <PageShell
      title="Payroll"
      subtitle="Salary configurations, monthly payroll runs, and payslips will be managed here."
      icon={Wallet}
      highlights={payrollHighlights}
    />
  );
}
