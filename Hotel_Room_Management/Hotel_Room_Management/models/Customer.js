import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  idProofType: {
    type: String,
    required: [true, 'ID proof type is required'],
    enum: ['Aadhaar', 'Passport', 'Driving License']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: false });

export default mongoose.model('Customer', customerSchema);
