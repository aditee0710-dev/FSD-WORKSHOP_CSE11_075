import express from 'express';
import {
  createBooking, getAllBookings, getBookingById, getBookingsByCustomer, cancelBooking
} from '../controllers/bookingController.js';

const router = express.Router();
router.post('/', createBooking);
router.get('/', getAllBookings);
router.get('/customer/:customerId', getBookingsByCustomer);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);
export default router;
