import mongoose from 'mongoose';
import Department from '../models/Department.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getEmployees = async (req, res, next) => {
  try {
    const { search, department, status } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { employeeId: regex },
        { designation: regex },
      ];
    }

    if (department && department.trim()) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        res.status(400);
        return next(new Error('Invalid department filter'));
      }
      filter.department = department;
    }

    if (status && ['Active', 'Inactive'].includes(status)) {
      filter.status = status;
    }

    const employees = await Employee.find(filter)
      .populate('department', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ employees });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid employee ID'));
    }

    const employee = await Employee.findById(id)
      .populate('department', 'name description')
      .populate('user', 'name email role status');

    if (!employee) {
      res.status(404);
      return next(new Error('Employee not found'));
    }

    res.status(200).json({ employee });
  } catch (error) {
    next(error);
  }
};

export const createEmployee = async (req, res, next) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      gender,
      dateOfBirth,
      address,
      department,
      designation,
      joiningDate,
      salary,
      status,
      createAccount,
    } = req.body;

    if (
      !employeeId ||
      !name ||
      !email ||
      !phone ||
      !designation ||
      salary === undefined ||
      salary === ''
    ) {
      res.status(400);
      return next(
        new Error(
          'Employee ID, name, email, phone, designation, and salary are required'
        )
      );
    }

    const numericSalary = Number(salary);
    if (Number.isNaN(numericSalary) || numericSalary < 0) {
      res.status(400);
      return next(new Error('Salary must be a valid non-negative number'));
    }

    const normalizedEmployeeId = employeeId.trim();
    const normalizedEmail = email.toLowerCase().trim();

    const existingEmployee = await Employee.findOne({
      $or: [{ employeeId: normalizedEmployeeId }, { email: normalizedEmail }],
    });

    if (existingEmployee) {
      res.status(409);
      const message =
        existingEmployee.employeeId === normalizedEmployeeId
          ? 'An employee with this Employee ID already exists'
          : 'An employee with this email already exists';
      return next(new Error(message));
    }

    let departmentId = null;
    if (department) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        res.status(400);
        return next(new Error('Invalid department selected'));
      }
      const existingDepartment = await Department.findById(department);
      if (!existingDepartment) {
        res.status(404);
        return next(new Error('Selected department not found'));
      }
      departmentId = existingDepartment._id;
    }

    let linkedUser = await User.findOne({ email: normalizedEmail });
    let accountCreated = false;

    if (!linkedUser && createAccount) {
      linkedUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: 'Employee@123',
        role: 'employee',
        status: status === 'Inactive' ? 'Inactive' : 'Active',
      });
      accountCreated = true;
    }

    const employee = await Employee.create({
      employeeId: normalizedEmployeeId,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      gender: gender || 'Male',
      dateOfBirth: dateOfBirth || undefined,
      address: address ? address.trim() : '',
      department: departmentId,
      designation: designation.trim(),
      joiningDate: joiningDate || Date.now(),
      salary: numericSalary,
      status: status === 'Inactive' ? 'Inactive' : 'Active',
      user: linkedUser ? linkedUser._id : null,
    });

    if (linkedUser) {
      linkedUser.employeeId = employee._id;
      await linkedUser.save();
    }

    const populatedEmployee = await Employee.findById(employee._id).populate(
      'department',
      'name'
    );

    res.status(201).json({
      employee: populatedEmployee,
      accountCreated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid employee ID'));
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      res.status(404);
      return next(new Error('Employee not found'));
    }

    const {
      employeeId,
      name,
      email,
      phone,
      gender,
      dateOfBirth,
      address,
      department,
      designation,
      joiningDate,
      salary,
      status,
    } = req.body;

    if (
      !employeeId ||
      !name ||
      !email ||
      !phone ||
      !designation ||
      salary === undefined ||
      salary === ''
    ) {
      res.status(400);
      return next(
        new Error(
          'Employee ID, name, email, phone, designation, and salary are required'
        )
      );
    }

    const numericSalary = Number(salary);
    if (Number.isNaN(numericSalary) || numericSalary < 0) {
      res.status(400);
      return next(new Error('Salary must be a valid non-negative number'));
    }

    const normalizedEmployeeId = employeeId.trim();
    const normalizedEmail = email.toLowerCase().trim();

    const duplicate = await Employee.findOne({
      _id: { $ne: id },
      $or: [{ employeeId: normalizedEmployeeId }, { email: normalizedEmail }],
    });

    if (duplicate) {
      res.status(409);
      const message =
        duplicate.employeeId === normalizedEmployeeId
          ? 'Another employee already uses this Employee ID'
          : 'Another employee already uses this email';
      return next(new Error(message));
    }

    let departmentId = null;
    if (department) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        res.status(400);
        return next(new Error('Invalid department selected'));
      }
      const existingDepartment = await Department.findById(department);
      if (!existingDepartment) {
        res.status(404);
        return next(new Error('Selected department not found'));
      }
      departmentId = existingDepartment._id;
    }

    employee.employeeId = normalizedEmployeeId;
    employee.name = name.trim();
    employee.email = normalizedEmail;
    employee.phone = phone.trim();
    employee.gender = gender || employee.gender;
    employee.dateOfBirth = dateOfBirth || null;
    employee.address = address ? address.trim() : '';
    employee.department = departmentId;
    employee.designation = designation.trim();
    employee.joiningDate = joiningDate || employee.joiningDate;
    employee.salary = numericSalary;
    employee.status = status === 'Inactive' ? 'Inactive' : 'Active';

    await employee.save();

    const populatedEmployee = await Employee.findById(employee._id).populate(
      'department',
      'name'
    );

    res.status(200).json({ employee: populatedEmployee });
  } catch (error) {
    next(error);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid employee ID'));
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      res.status(404);
      return next(new Error('Employee not found'));
    }

    if (employee.user) {
      await User.findByIdAndUpdate(employee.user, { employeeId: null });
    }

    await employee.deleteOne();

    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
};
