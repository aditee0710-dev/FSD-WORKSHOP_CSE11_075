import mongoose from 'mongoose';
import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getDepartmentCountsMap = async () => {
  const counts = await Employee.aggregate([
    { $match: { department: { $ne: null } } },
    {
      $group: {
        _id: '$department',
        employeeCount: { $sum: 1 },
        activeEmployeeCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] },
        },
      },
    },
  ]);

  const map = new Map();
  for (const entry of counts) {
    map.set(String(entry._id), {
      employeeCount: entry.employeeCount,
      activeEmployeeCount: entry.activeEmployeeCount,
    });
  }
  return map;
};

const enrichDepartment = (departmentDoc, countsMap) => {
  const obj = departmentDoc.toObject();
  const counts = countsMap.get(String(obj._id)) || {
    employeeCount: 0,
    activeEmployeeCount: 0,
  };
  return {
    ...obj,
    employeeCount: counts.employeeCount,
    activeEmployeeCount: counts.activeEmployeeCount,
  };
};

export const getDepartments = async (req, res, next) => {
  try {
    const [departments, countsMap] = await Promise.all([
      Department.find()
        .populate('manager', 'name employeeId designation')
        .sort({ name: 1 }),
      getDepartmentCountsMap(),
    ]);

    const enriched = departments.map((dept) => enrichDepartment(dept, countsMap));
    res.status(200).json({ departments: enriched });
  } catch (error) {
    next(error);
  }
};

export const getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid department ID'));
    }

    const department = await Department.findById(id).populate(
      'manager',
      'name employeeId designation email status'
    );

    if (!department) {
      res.status(404);
      return next(new Error('Department not found'));
    }

    const employees = await Employee.find({ department: id })
      .select('employeeId name email phone designation status joiningDate')
      .sort({ name: 1 });

    const activeEmployeeCount = employees.filter(
      (emp) => emp.status === 'Active'
    ).length;

    res.status(200).json({
      department: {
        ...department.toObject(),
        employeeCount: employees.length,
        activeEmployeeCount,
      },
      employees,
    });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { name, description, manager } = req.body;

    if (!name || !name.trim()) {
      res.status(400);
      return next(new Error('Department name is required'));
    }

    const trimmedName = name.trim();
    const existingDepartment = await Department.findOne({
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i'),
    });

    if (existingDepartment) {
      res.status(409);
      return next(new Error('A department with this name already exists'));
    }

    let managerEmployee = null;
    if (manager) {
      if (!mongoose.Types.ObjectId.isValid(manager)) {
        res.status(400);
        return next(new Error('Invalid manager selected'));
      }
      managerEmployee = await Employee.findById(manager);
      if (!managerEmployee) {
        res.status(404);
        return next(new Error('Selected manager not found'));
      }
    }

    const department = await Department.create({
      name: trimmedName,
      description: description ? description.trim() : '',
      manager: managerEmployee ? managerEmployee._id : null,
    });

    if (managerEmployee && !managerEmployee.department) {
      managerEmployee.department = department._id;
      await managerEmployee.save();
    }

    const [populatedDepartment, countsMap] = await Promise.all([
      Department.findById(department._id).populate(
        'manager',
        'name employeeId designation'
      ),
      getDepartmentCountsMap(),
    ]);

    res.status(201).json({
      department: enrichDepartment(populatedDepartment, countsMap),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid department ID'));
    }

    const department = await Department.findById(id);

    if (!department) {
      res.status(404);
      return next(new Error('Department not found'));
    }

    const { name, description, manager } = req.body;

    if (!name || !name.trim()) {
      res.status(400);
      return next(new Error('Department name is required'));
    }

    const trimmedName = name.trim();
    const duplicate = await Department.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i'),
    });

    if (duplicate) {
      res.status(409);
      return next(new Error('Another department already uses this name'));
    }

    let managerEmployee = null;
    if (manager) {
      if (!mongoose.Types.ObjectId.isValid(manager)) {
        res.status(400);
        return next(new Error('Invalid manager selected'));
      }
      managerEmployee = await Employee.findById(manager);
      if (!managerEmployee) {
        res.status(404);
        return next(new Error('Selected manager not found'));
      }
    }

    department.name = trimmedName;
    department.description = description ? description.trim() : '';
    department.manager = managerEmployee ? managerEmployee._id : null;

    await department.save();

    if (managerEmployee && !managerEmployee.department) {
      managerEmployee.department = department._id;
      await managerEmployee.save();
    }

    const [populatedDepartment, countsMap] = await Promise.all([
      Department.findById(department._id).populate(
        'manager',
        'name employeeId designation'
      ),
      getDepartmentCountsMap(),
    ]);

    res.status(200).json({
      department: enrichDepartment(populatedDepartment, countsMap),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid department ID'));
    }

    const department = await Department.findById(id);

    if (!department) {
      res.status(404);
      return next(new Error('Department not found'));
    }

    const assignedCount = await Employee.countDocuments({ department: id });

    if (assignedCount > 0) {
      res.status(400);
      return next(
        new Error(
          `Cannot delete department while ${assignedCount} employee(s) are assigned to it. Reassign them first.`
        )
      );
    }

    await department.deleteOne();

    res.status(200).json({ message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const assignEmployeesToDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { employeeIds } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid department ID'));
    }

    const department = await Department.findById(id);

    if (!department) {
      res.status(404);
      return next(new Error('Department not found'));
    }

    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
      res.status(400);
      return next(new Error('Please select at least one employee to assign'));
    }

    const hasInvalidId = employeeIds.some(
      (empId) => !mongoose.Types.ObjectId.isValid(empId)
    );

    if (hasInvalidId) {
      res.status(400);
      return next(new Error('One or more selected employee IDs are invalid'));
    }

    await Employee.updateMany(
      { _id: { $in: employeeIds } },
      { $set: { department: id } }
    );

    const [populatedDepartment, employees] = await Promise.all([
      Department.findById(id).populate(
        'manager',
        'name employeeId designation email status'
      ),
      Employee.find({ department: id })
        .select('employeeId name email phone designation status joiningDate')
        .sort({ name: 1 }),
    ]);

    const activeEmployeeCount = employees.filter(
      (emp) => emp.status === 'Active'
    ).length;

    res.status(200).json({
      message: 'Employees assigned to department successfully',
      department: {
        ...populatedDepartment.toObject(),
        employeeCount: employees.length,
        activeEmployeeCount,
      },
      employees,
    });
  } catch (error) {
    next(error);
  }
};
