import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import DeleteEmployeeModal from '../components/employees/DeleteEmployeeModal';
import EmployeeDetailModal from '../components/employees/EmployeeDetailModal';
import EmployeeFormModal from '../components/employees/EmployeeFormModal';
import { useAuth } from '../hooks/useAuth';
import {
  createEmployee,
  deleteEmployee,
  getDepartments,
  getEmployees,
  updateEmployee,
} from '../services/employeeService';

const formatDate = (value) => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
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

export default function EmployeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [viewingEmployee, setViewingEmployee] = useState(null);

  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchDepartments = useCallback(async () => {
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch {
      setDepartments([]);
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getEmployees({
        search: search.trim(),
        department: departmentFilter,
        status: statusFilter,
      });
      setEmployees(data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load employees right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, departmentFilter, statusFilter]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSaveEmployee = async (payload) => {
    setFormSubmitting(true);
    setFormError('');

    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee._id, payload);
      } else {
        await createEmployee(payload);
      }
      setIsFormOpen(false);
      setEditingEmployee(null);
      await fetchEmployees();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to save employee record.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) {
      return;
    }

    setDeleteLoading(true);
    setDeleteError('');

    try {
      await deleteEmployee(deletingEmployee._id);
      setDeletingEmployee(null);
      await fetchEmployees();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Failed to delete employee.'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const hasActiveFilters = Boolean(search || departmentFilter || statusFilter);

  const handleResetFilters = () => {
    setSearch('');
    setDepartmentFilter('');
    setStatusFilter('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Employee Directory
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage staff profiles, department assignments, and compensation.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-950"
          >
            <Plus className="h-4 w-4" />
            <span>Add Employee</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, email, or designation..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchEmployees}
              className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-slate-900" />
            <p className="mt-3 text-sm font-medium">Loading employees...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              No employees found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria to see more records.'
                : 'Get started by adding your first employee to the directory.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            ) : (
              isAdmin && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Employee</span>
                </button>
              )
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Employee ID</th>
                  <th className="px-5 py-3.5">Employee</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Designation</th>
                  <th className="px-5 py-3.5">Joining Date</th>
                  <th className="px-5 py-3.5">Salary</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {employees.map((emp) => (
                  <tr
                    key={emp._id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {emp.employeeId}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{emp.name}</p>
                      <p className="text-xs text-slate-500">{emp.email}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {emp.department?.name || 'Unassigned'}
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {emp.designation}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(emp.joiningDate)}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {formatSalary(emp.salary)}
                    </td>
                    <td className="px-5 py-4">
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
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingEmployee(emp)}
                          title="View Details"
                          aria-label={`View ${emp.name}`}
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(emp)}
                              title="Edit Employee"
                              aria-label={`Edit ${emp.name}`}
                              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeletingEmployee(emp);
                              }}
                              title="Delete Employee"
                              aria-label={`Delete ${emp.name}`}
                              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EmployeeFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveEmployee}
        employee={editingEmployee}
        departments={departments}
        submitting={formSubmitting}
        serverError={formError}
      />

      <EmployeeDetailModal
        isOpen={Boolean(viewingEmployee)}
        onClose={() => setViewingEmployee(null)}
        employee={viewingEmployee}
      />

      <DeleteEmployeeModal
        isOpen={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleConfirmDelete}
        employee={deletingEmployee}
        deleting={deleteLoading}
        error={deleteError}
      />
    </div>
  );
}
