import mongoose from 'mongoose';
import Customer from '../models/Customer.js';

// POST /api/customers - Register a customer
export const createCustomer = async (req, res, next) => {
  try {
    const { customerName, email, phone, address, idProofType } = req.body;
    if (!customerName || !email || !phone || !address || !idProofType) {
      return res.status(400).json({ message: 'customerName, email, phone, address and idProofType are required' });
    }
    const customer = await Customer.create({ customerName, email, phone, address, idProofType });
    res.status(201).json({ message: 'Customer registered successfully', customer });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email is already registered' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
};

// GET /api/customers - Retrieve all customers
export const getAllCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.status(200).json({ count: customers.length, customers });
  } catch (error) { next(error); }
};

// GET /api/customers/:id - Retrieve one customer
export const getCustomerById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid customer ID' });
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.status(200).json(customer);
  } catch (error) { next(error); }
};

// PUT /api/customers/:id - Update customer
export const updateCustomer = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid customer ID' });
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.status(200).json({ message: 'Customer updated successfully', customer });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email is already registered' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
};

// DELETE /api/customers/:id - Delete customer
export const deleteCustomer = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid customer ID' });
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.status(200).json({ message: 'Customer deleted successfully', customer });
  } catch (error) { next(error); }
};
