import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building,
  Calendar,
  DollarSign,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { getEmployeeById } from '../../services/employeeService';

const formatDate = (value) => {
  if (!value) {
    return 'Not specified';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Not specified';
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatSalary = (value) => {
  if (value === undefined || value === null) {
    return '—';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
};

export default function EmployeeDetailModal({ isOpen, onClose, employee }) {
  const [detail, setDetail] = useState(employee);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !employee?._id) {
      return;
    }

    let isMounted = true;
    setDetail(employee);
    setLoading(true);

    getEmployeeById(employee._id)
      .then((data) => {
        if (isMounted) {
          setDetail(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, employee]);

  if (!isOpen || !detail) {
    return null;
  }

  const initials = detail.name
    ? detail.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'EM';

  const infoItems = [
    { label: 'Employee ID', value: detail.employeeId, icon: Briefcase },
    { label: 'Work Email', value: detail.email, icon: Mail },
    { label: 'Phone', value: detail.phone, icon: Phone },
    {
      label: 'Department',
      value: detail.department?.name || 'Unassigned',
      icon: Building,
    },
    { label: 'Gender', value: detail.gender || 'Not specified', icon: User },
    {
      label: 'Date of Birth',
      value: formatDate(detail.dateOfBirth),
      icon: Calendar,
    },
    {
      label: 'Joining Date',
      value: formatDate(detail.joiningDate),
      icon: Calendar,
    },
    { label: 'Salary', value: formatSalary(detail.salary), icon: DollarSign },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Employee Profile
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
                {initials}
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  {detail.name}
                </h4>
                <p className="text-sm text-slate-600">{detail.designation}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              )}
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                  detail.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                    : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                }`}
              >
                {detail.status}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {infoItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              <span>Address</span>
            </div>
            <p className="mt-1 text-sm text-slate-800">
              {detail.address || 'No address recorded'}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <ShieldCheck className="h-4 w-4 text-slate-900" />
              <span>
                Portal Account:{' '}
                <strong className="font-semibold text-slate-900">
                  {detail.user ? `Linked (${detail.user.role || 'employee'})` : 'Not linked'}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-950"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
