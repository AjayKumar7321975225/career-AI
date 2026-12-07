const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { uploadFileToStorage } = require('../config/cloudinary');
const { sendEmail, isSmtpConfigured } = require('../config/mailer');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const buildAuthPayload = async (user) => {
  let profile = null;
  if (user.role === 'student') {
    profile = await StudentProfile.findOne({ user: user._id }).populate('activeResume');
  } else if (user.role === 'recruiter') {
    profile = await RecruiterProfile.findOne({ user: user._id }).populate('company');
  }
  const unreadNotifications = await Notification.countDocuments({ user: user._id, isRead: false });

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      status: user.status,
      notificationPreferences: user.notificationPreferences,
      createdAt: user.createdAt,
    },
    profile,
    unreadNotifications,
  };
};

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'student', companyName, companyIndustry, location, headline } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }
  if (!['student', 'recruiter'].includes(role)) {
    throw new ApiError(400, 'Registration role must be either student or recruiter.');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role,
    lastLoginAt: new Date(),
  });

  if (role === 'student') {
    const profile = new StudentProfile({
      user: user._id,
      headline: headline || 'Computer Science Student',
      location: location || '',
      skills: [],
    });
    profile.calculateCompletion();
    await profile.save();
  } else if (role === 'recruiter') {
    let company = null;
    if (companyName && companyName.trim()) {
      company = await Company.create({
        name: companyName.trim(),
        industry: companyIndustry || 'Technology',
        headquarters: location || 'Bengaluru, India',
        createdBy: user._id,
      });
    }
    await RecruiterProfile.create({
      user: user._id,
      company: company ? company._id : null,
      title: headline || 'Talent Acquisition Lead',
    });
  }

  await Notification.create({
    user: user._id,
    type: 'system',
    title: 'Welcome to CareerAI!',
    message:
      role === 'student'
        ? 'Complete your profile and upload your resume to unlock personalized AI job matches.'
        : 'Set up your company profile and publish your first job opening.',
    link: role === 'student' ? '/student/profile' : '/recruiter/company',
  });

  const token = signToken(user);
  const payload = await buildAuthPayload(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    ...payload,
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended by an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  const payload = await buildAuthPayload(user);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    ...payload,
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const payload = await buildAuthPayload(req.user);
  res.json({ success: true, ...payload });
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, 'Email address is required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Return neutral success for security
    return res.json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been sent.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'CareerAI Password Reset Request',
    text: `Reset your CareerAI password using this link (valid for 30 minutes): ${resetUrl}`,
    html: `<p>Hi ${user.name},</p><p>Click the link below to reset your CareerAI password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  });

  res.json({
    success: true,
    message: 'Password reset instructions generated.',
    // Provide preview link when SMTP is in demo mode so B.Tech project evaluation can test the full flow
    ...(!isSmtpConfigured() ? { demoResetToken: rawToken, demoResetUrl: `/reset-password?token=${rawToken}` } : {}),
  });
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw new ApiError(400, 'Reset token and new password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successful. You can now log in with your new password.',
  });
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password updated successfully.' });
});

// PUT /api/auth/settings
const updateSettings = asyncHandler(async (req, res) => {
  const { name, notificationPreferences } = req.body;
  const user = await User.findById(req.user._id);

  if (name && name.trim()) user.name = name.trim();
  if (notificationPreferences) {
    user.notificationPreferences = {
      ...user.notificationPreferences,
      ...notificationPreferences,
    };
  }
  await user.save();

  const payload = await buildAuthPayload(user);
  res.json({ success: true, message: 'Settings updated.', ...payload });
});

// POST /api/auth/avatar
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }
  const uploaded = await uploadFileToStorage(req.file, 'avatars');
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      avatar: uploaded.url,
      avatarPublicId: uploaded.publicId,
      avatarStorageType: uploaded.storageType,
    },
    { new: true }
  );

  res.json({
    success: true,
    message: 'Profile picture updated.',
    avatar: user.avatar,
  });
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
  updateSettings,
  uploadAvatar,
};
