const User = require('../models/User.model');
const EmployeeProfile = require('../models/EmployeeProfile.model');
const Performance = require('../models/Performance.model');
const bcrypt = require('bcryptjs');

// @GET /api/users — Admin/Manager get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { role: filterRole, managerId } = req.query;
    let query = {};

    if (req.user.role === 'manager') {
      query.managerId = req.user._id;
      query.role = 'employee';
    } else if (req.user.role === 'admin') {
      if (filterRole) query.role = filterRole;
      if (managerId) query.managerId = managerId;
    }

    const users = await User.find(query).populate('managerId', 'name email').select('-password -refreshToken');
    const profiles = await EmployeeProfile.find({ userId: { $in: users.map(u => u._id) } });
    const profileMap = {};
    profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

    const data = users.map(u => ({
      ...u.toObject(),
      profile: profileMap[u._id.toString()] || null,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('managerId', 'name email').select('-password -refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const profile = await EmployeeProfile.findOne({ userId: user._id });
    const performance = await Performance.findOne({ userId: user._id });

    res.json({ success: true, data: { ...user.toObject(), profile, performance } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/users — Admin/Manager create employee
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, managerId, department, salary, designation, phone, address, joiningDate } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already exists.' });

    // Managers can only create employees under themselves
    const assignedManagerId = req.user.role === 'manager' ? req.user._id : (managerId || null);

    const user = await User.create({
      name, email, password: password || 'Password@123',
      role: role || 'employee',
      managerId: assignedManagerId,
    });

    await EmployeeProfile.create({
      userId: user._id,
      department: department || 'General',
      salary: salary || 0,
      designation: designation || 'Employee',
      phone: phone || '',
      address: address || '',
      joiningDate: joiningDate || new Date(),
    });

    await Performance.create({ userId: user._id });

    const newUser = await User.findById(user._id).select('-password -refreshToken');
    const profile = await EmployeeProfile.findOne({ userId: user._id });

    res.status(201).json({ success: true, message: 'Employee created successfully.', data: { ...newUser.toObject(), profile } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, managerId, isActive, department, salary, designation, phone, address, status } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, managerId, isActive },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const profile = await EmployeeProfile.findOneAndUpdate(
      { userId: req.params.id },
      { department, salary, designation, phone, address, status },
      { new: true, upsert: true }
    );

    res.json({ success: true, data: { ...user.toObject(), profile } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/users/:id — Admin only
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    await EmployeeProfile.findOneAndDelete({ userId: req.params.id });
    await Performance.findOneAndDelete({ userId: req.params.id });
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/users/managers — For admin to list managers
exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: 'manager', isActive: true }).select('name email');
    res.json({ success: true, data: managers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/users/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
