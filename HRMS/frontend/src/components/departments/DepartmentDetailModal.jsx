import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building,
  Check,
  Loader2,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  assignEmployeesToDepartment,
  getDepartmentById,
} from '../../services/departmentService';

export default function DepartmentDetailModal({
  isOpen,
  onClose,
  department,
  allEmployees = [],
  isAdmin = false,
  initialShowAssign = false,
  onAssigned,
}) {
  const [detail, setDetail] = useState(department);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showAssignPanel, setShowAssignPanel] = useState(initialShowAssign);
  const [assignSearch, setAssignSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');

  useEffect(() => {
    if (!isOpen || !department?._id) {
      return;
    }

    let isMounted = true;
    setDetail(department);
    setRoster([]);
    setLoading(true);
    setError('');
    setShowAssignPanel(initialShowAssign);
    setAssignSearch('');
    setSelectedIds([]);
    setAssignError('');
    setAssignSuccess('');

    getDepartmentById(department._id)
      .then((data) => {
        if (isMounted) {
          setDetail(data.department);
          setRoster(data.employees || []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load department details.'
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, department, initialShowAssign]);

  if (!isOpen || !detail) {
    return null;
  }

  const rosterIds = new Set(roster.map((emp) => emp._id));
  const assignableEmployees = allEmployees.filter((emp) => {
    if (rosterIds.has(emp._id)) {
      return false;
    }
    if (!assignSearch.trim()) {
      return true;
    }
    const q = assignSearch.toLowerCase();
    return (
      emp.name?.toLowerCase().includes(q) ||
      emp.employeeId?.toLowerCase().includes(q) ||
      emp.designation?.toLowerCase().includes(q)
    );
  });

  const toggleEmployeeSelection = (empId) => {
    setSelectedIds((prev) =>
      prev.includes(empId)
        ? prev.filter((id) => id !== empId)
        : [...prev, empId]
    );
  };

  const handleAssignSubmit = async () => {
    if (selectedIds.length === 0) {
      setAssignError('Select at least one employee to assign.');
      return;
    }

    setAssigning(true);
    setAssignError('');
    setAssignSuccess('');

    try {
      const response = await assignEmployeesToDepartment(
        detail._id,
        selectedIds
      );
      setDetail(response.department);
      setRoster(response.employees || []);
      setSelectedIds([]);
      setAssignSuccess('Employees assigned successfully.');
      if (onAssigned) {
        await onAssigned();
      }
    } catch (err) {
      setAssignError(
        err.response?.data?.message || 'Failed to assign employees.'
      );
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {detail.name}
              </h3>
              <p className="text-xs text-slate-500">
                Department overview & team roster
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {detail.description || 'No description provided for this unit.'}
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Department Manager
                </p>
                {detail.manager ? (
                  <div className="mt-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {detail.manager.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {detail.manager.designation}
                    </p>
                  </div>
                ) : (
                  <span className="mt-1 inline-flex rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    Unassigned
                  </span>
                )}
              </div>

              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                  <Users className="h-3.5 w-3.5" />
                  <span>{detail.employeeCount ?? roster.length} Members</span>
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isAdmin && (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-slate-900" />
                  <h4 className="text-sm font-semibold text-slate-900">
                    Assign Employees
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssignPanel((prev) => !prev)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  {showAssignPanel ? 'Hide Selector' : 'Select Employees'}
                </button>
              </div>

              {showAssignPanel && (
                <div className="space-y-3 border-t border-slate-200 p-4">
                  {assignError && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{assignError}</span>
                    </div>
                  )}

                  {assignSuccess && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>{assignSuccess}</span>
                    </div>
                  )}

                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={assignSearch}
                      onChange={(e) => setAssignSearch(e.target.value)}
                      placeholder="Filter available employees by name, ID, or designation..."
                      className="w-full rounded-xl border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                    />
                  </div>

                  {assignableEmployees.length === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-500">
                      All matching employees are already assigned to this
                      department.
                    </p>
                  ) : (
                    <div className="max-h-48 divide-y divide-slate-200 overflow-y-auto rounded-xl border border-slate-200">
                      {assignableEmployees.map((emp) => {
                        const checked = selectedIds.includes(emp._id);
                        return (
                          <label
                            key={emp._id}
                            className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleEmployeeSelection(emp._id)}
                                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                              />
                              <div>
                                <p className="text-sm font-medium text-slate-900">
                                  {emp.name}{' '}
                                  <span className="text-xs text-slate-500">
                                    ({emp.employeeId})
                                  </span>
                                </p>
                                <p className="text-xs text-slate-500">
                                  {emp.designation} • Currently:{' '}
                                  {emp.department?.name || 'Unassigned'}
                                </p>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-500">
                      {selectedIds.length} employee(s) selected
                    </span>
                    <button
                      type="button"
                      onClick={handleAssignSubmit}
                      disabled={assigning || selectedIds.length === 0}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {assigning && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      <span>Assign to {detail.name}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <UserCheck className="h-4 w-4 text-slate-700" />
                <span>Department Team Roster</span>
              </h4>
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center rounded-xl border border-slate-200 py-10 text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-slate-900" />
              </div>
            ) : roster.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No employees assigned yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Use the Assign Employees selector above to add team members.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-2.5">ID</th>
                      <th className="px-4 py-2.5">Employee</th>
                      <th className="px-4 py-2.5">Designation</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {roster.map((emp) => (
                      <tr key={emp._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {emp.employeeId}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">
                            {emp.name}
                          </p>
                          <p className="text-xs text-slate-500">{emp.email}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {emp.designation}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                              emp.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                            }`}
                          >
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
