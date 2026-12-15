import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building,
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  Users,
  Wallet,
} from 'lucide-react';

const moduleShortcuts = [
  {
    to: '/employees',
    title: 'Employees',
    description: 'Manage employee profiles, roles, and onboarding records.',
    icon: Users,
  },
  {
    to: '/departments',
    title: 'Departments',
    description: 'Organize teams, reporting lines, and department heads.',
    icon: Building,
  },
  {
    to: '/attendance',
    title: 'Attendance',
    description: 'Track daily check-ins, work hours, and attendance logs.',
    icon: CalendarCheck,
  },
  {
    to: '/leaves',
    title: 'Leave Management',
    description: 'Review time-off requests, balances, and approvals.',
    icon: CalendarOff,
  },
  {
    to: '/payroll',
    title: 'Payroll',
    description: 'Prepare salary structures, deductions, and monthly runs.',
    icon: Wallet,
  },
];

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
            <CheckCircle2 className="h-3.5 w-3.5 text-blue-300" />
            Dashboard Ready
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            HRMS Operations Dashboard
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Navigate across core HR modules using the sidebar or select a
            workspace section below.
          </p>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {moduleShortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
