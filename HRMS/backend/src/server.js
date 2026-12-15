import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import seedAdminUser from './utils/seedAdmin.js';
import seedDepartments from './utils/seedDepartments.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await seedAdminUser();
  await seedDepartments();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
