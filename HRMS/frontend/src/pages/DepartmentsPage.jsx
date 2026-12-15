import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import DeleteDepartmentModal from '../components/departments/DeleteDepartmentModal';
import DepartmentDetailModal from '../components/departments/DepartmentDetailModal';
import DepartmentFormModal from '../components/departments/DepartmentFormModal';
import { useAuth } from '../hooks/useAuth';
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from '../services/departmentService';
import { getEmployees } from '../services/employeeService';

export default function DepartmentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [detailState, setDetailState] = useState({
    department: null,
    initialShowAssign: false,
  });

  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [deptData, empData] = await Promise.all([
        getDepartments(),
        getEmployees(),
      ]);
      setDepartments(deptData);
      setEmployees(empData);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load departments right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredDepartments = departments.filter((dept) => {
    if (!search.trim()) {
      return true;
    }
    const query = search.toLowerCase();
    return (
      dept.name?.toLowerCase().includes(query) ||
      dept.description?.toLowerCase().includes(query) ||
      dept.manager?.name?.toLowerCase().includes(query)
    );
  });

  const totalAssignedStaff = departments.reduce(
    (sum, dept) => sum + (dept.employeeCount || 0),
    0
  );

  const openAddModal = () => {
    setEditingDepartment(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (department) => {
    setEditingDepartment(department);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSaveDepartment = async (payload) => {
    setFormSubmitting(true);
    setFormError('');

    try {
      if (editingDepartment) {
        await updateDepartment(editingDepartment._id, payload);
      } else {
        await createDepartment(payload);
      }
      setIsFormOpen(false);
      setEditingDepartment(null);
      await fetchData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to save department.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDepartment) {
      return;
    }

    setDeleteLoading(true);
    setDeleteError('');

    try {
      await deleteDepartment(deletingDepartment._id);
      setDeletingDepartment(null);
      await fetchData();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Failed to delete department.'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Departments
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Organize business units, assign department managers, and manage team
            rosters.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-950"
          >
            <Plus className="h-4 w-4" />
            <span>Add Department</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Departments
            </p>
            <Building className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {departments.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Assigned Staff
            </p>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalAssignedStaff}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              With Assigned Manager
            </p>
            <UserCheck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {departments.filter((dept) => Boolean(dept.manager)).length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments by name, description, or manager..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-slate-900" />
          <p className="mt-3 text-sm font-medium">Loading departments...</p>
        </div>
      ) : filteredDepartments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Building className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No departments found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {search
              ? 'No departments matched your search query.'
              : 'Create your first department to organize teams and managers.'}
          </p>
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Search
            </button>
          ) : (
            isAdmin && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950"
              >
                <Plus className="h-4 w-4" />
                <span>Add Department</span>
              </button>
            )
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDepartments.map((dept) => (
            <div
              key={dept._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Building className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                    <Users className="h-3.5 w-3.5 text-slate-600" />
                    <span>{dept.employeeCount || 0} Staff</span>
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {dept.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {dept.description || 'No description added yet.'}
                </p>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Department Manager
                  </p>
                  {dept.manager ? (
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {dept.manager.name}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({dept.manager.designation})
                      </span>
                    </p>
                  ) : (
                    <span className="mt-1 inline-flex rounded-md bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                      Unassigned
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setDetailState({
                      department: dept,
                      initialShowAssign: false,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Team</span>
                </button>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setDetailState({
                          department: dept,
                          initialShowAssign: true,
                        })
                      }
                      title="Assign Employees"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Assign</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(dept)}
                      title="Edit Department"
                      aria-label={`Edit ${dept.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setDeletingDepartment(dept);
                      }}
                      title="Delete Department"
                      aria-label={`Delete ${dept.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <DepartmentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveDepartment}
        department={editingDepartment}
        employees={employees}
        submitting={formSubmitting}
        serverError={formError}
      />

      <DepartmentDetailModal
        isOpen={Boolean(detailState.department)}
        onClose={() =>
          setDetailState({ department: null, initialShowAssign: false })
        }
        department={detailState.department}
        allEmployees={employees}
        isAdmin={isAdmin}
        initialShowAssign={detailState.initialShowAssign}
        onAssigned={fetchData}
      />

      <DeleteDepartmentModal
        isOpen={Boolean(deletingDepartment)}
        onClose={() => setDeletingDepartment(null)}
        onConfirm={handleConfirmDelete}
        department={deletingDepartment}
        deleting={deleteLoading}
        error={deleteError}
      />
    </div>
  );
}
