import mongoose from 'mongoose';
import Room from '../models/Room.js';

// POST /api/rooms - Add a new room
export const createRoom = async (req, res, next) => {
  try {
    const { roomNumber, roomType, pricePerNight, capacity, amenities, status } = req.body;

    if (!roomNumber || !roomType || pricePerNight === undefined || capacity === undefined) {
      return res.status(400).json({
        message: 'roomNumber, roomType, pricePerNight and capacity are required'
      });
    }

    const room = await Room.create({
      roomNumber, roomType, pricePerNight, capacity, amenities, status
    });

    res.status(201).json({ message: 'Room added successfully', room });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Room number already exists' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

// GET /api/rooms - Get all rooms
export const getAllRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.status(200).json({ count: rooms.length, rooms });
  } catch (error) {
    next(error);
  }
};

// GET /api/rooms/:id - Get one room by MongoDB ID
export const getRoomById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid room ID' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.status(200).json(room);
  } catch (error) {
    next(error);
  }
};

// PUT /api/rooms/:id - Update room details
export const updateRoom = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid room ID' });
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.status(200).json({ message: 'Room updated successfully', room });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Room number already exists' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

// DELETE /api/rooms/:id - Delete a room
export const deleteRoom = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid room ID' });
    }

    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.status(200).json({ message: 'Room deleted successfully', room });
  } catch (error) {
    next(error);
  }
};
