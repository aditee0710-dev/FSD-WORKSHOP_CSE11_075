import express from 'express';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import roomRoutes from './routes/roomRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());
// used locally; Vercel serves public/ on its own
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));

// connect once, then reuse the connection
let db;
app.use('/api', async (req, res, next) => {
  try {
    db ??= mongoose.connect(process.env.MONGO_URI);
    await db;
    next();
  } catch (error) {
    db = null;
    next(error);
  }
});

app.use('/api/rooms', roomRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

export default app;