import mongoose from 'mongoose';
import Department from '../models/Department.js';

const starterDepartments = [
  {
    name: 'Engineering',
    description: 'Software development, infrastructure, and technical architecture.',
  },
  {
    name: 'Human Resources',
    description: 'Talent acquisition, people operations, and employee relations.',
  },
  {
    name: 'Finance',
    description: 'Accounting, payroll administration, and financial planning.',
  },
  {
    name: 'Operations',
    description: 'Business operations, facilities, and cross-functional delivery.',
  },
];

const seedDepartments = async () => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  try {
    const departmentCount = await Department.countDocuments();

    if (departmentCount > 0) {
      return;
    }

    await Department.insertMany(starterDepartments);
    console.log('Starter departments seeded');
  } catch (error) {
    console.error(`Department seed error: ${error.message}`);
  }
};

export default seedDepartments;
