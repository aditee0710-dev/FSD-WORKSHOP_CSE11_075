import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Customer from '../models/Customer.js';
import Room from '../models/Room.js';

// POST /api/bookings - Create a room booking
export const createBooking = async (req, res, next) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;
    if (!customerId || !roomId || !checkInDate || !checkOutDate || numberOfGuests === undefined) {
      return res.status(400).json({ message: 'customerId, roomId, checkInDate, checkOutDate and numberOfGuests are required' });
    }
    if (!mongoose.isValidObjectId(customerId) || !mongoose.isValidObjectId(roomId)) {
      return res.status(400).json({ message: 'Invalid customerId or roomId' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return res.status(400).json({ message: 'Valid dates are required and checkOutDate must be after checkInDate' });
    }

    const [customer, room] = await Promise.all([
      Customer.findById(customerId),
      Room.findById(roomId)
    ]);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.status !== 'Available') return res.status(400).json({ message: 'Room is under maintenance and cannot be booked' });
    if (!Number.isInteger(Number(numberOfGuests)) || Number(numberOfGuests) < 1) {
      return res.status(400).json({ message: 'numberOfGuests must be a positive whole number' });
    }
    if (Number(numberOfGuests) > room.capacity) {
      return res.status(400).json({ message: 'Number of guests exceeds room capacity' });
    }

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;
    const booking = await Booking.create({
      customerId, roomId, checkInDate: checkIn, checkOutDate: checkOut,
      numberOfGuests: Number(numberOfGuests), totalAmount
    });
    const populatedBooking = await Booking.findById(booking._id)
      .populate('customerId', 'customerName email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight');
    res.status(201).json({ message: 'Booking created successfully', booking: populatedBooking });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
};

// GET /api/bookings - Retrieve all bookings
export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('customerId', 'customerName email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight')
      .sort({ bookingDate: -1 });
    res.status(200).json({ count: bookings.length, bookings });
  } catch (error) { next(error); }
};

// GET /api/bookings/:id - Retrieve booking by ID
export const getBookingById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID' });
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'customerName email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json(booking);
  } catch (error) { next(error); }
};

// GET /api/bookings/customer/:customerId - Retrieve bookings of a customer
export const getBookingsByCustomer = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    if (!mongoose.isValidObjectId(customerId)) return res.status(400).json({ message: 'Invalid customer ID' });
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    const bookings = await Booking.find({ customerId })
      .populate('customerId', 'customerName email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight');
    res.status(200).json({ count: bookings.length, bookings });
  } catch (error) { next(error); }
};

// PUT /api/bookings/:id/cancel - Cancel a booking
export const cancelBooking = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID' });
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.bookingStatus === 'Cancelled') return res.status(400).json({ message: 'Booking is already cancelled' });
    booking.bookingStatus = 'Cancelled';
    await booking.save();
    await booking.populate('customerId', 'customerName email phone');
    await booking.populate('roomId', 'roomNumber roomType pricePerNight');
    res.status(200).json({ message: 'Booking cancelled successfully', booking });
  } catch (error) { next(error); }
};
