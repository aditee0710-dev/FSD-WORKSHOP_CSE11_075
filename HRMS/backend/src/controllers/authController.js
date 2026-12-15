import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  employeeId: user.employeeId,
  createdAt: user.createdAt,
});

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Name, email, and password are required'));
    }

    if (password.length < 6) {
      res.status(400);
      return next(new Error('Password must be at least 6 characters'));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const allowedRoles = ['admin', 'manager', 'employee'];
    const selectedRole = role && allowedRoles.includes(role) ? role : 'employee';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: selectedRole,
    });

    const token = signToken(user);

    res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Email and password are required'));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    if (user.status !== 'Active') {
      res.status(403);
      return next(new Error('Account is inactive. Contact an administrator.'));
    }

    const token = signToken(user);

    res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({
    user: formatUser(req.user),
  });
};
