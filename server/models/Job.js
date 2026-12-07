const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    responsibilities: [{ type: String, trim: true }],
    requirements: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    category: {
      type: String,
      trim: true,
      default: 'Software Engineering',
      index: true,
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'],
      default: 'Full-time',
      index: true,
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: 'Hybrid',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true,
    },
    experienceLevel: {
      type: String,
      enum: ['Fresher', '0-2 years', '2-5 years', '5+ years'],
      default: '0-2 years',
      index: true,
    },
    minExperience: { type: Number, default: 0 },
    maxExperience: { type: Number, default: 2 },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    salaryCurrency: { type: String, default: 'INR' },
    salaryPeriod: { type: String, enum: ['year', 'month'], default: 'year' },
    educationRequirement: {
      type: String,
      trim: true,
      default: "Bachelor's in Computer Science or related field",
    },
    openings: { type: Number, default: 1, min: 1 },
    applicationDeadline: { type: Date },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
      index: true,
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'pending',
      index: true,
    },
    moderationNote: { type: String, default: '' },
    applicantsCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

jobSchema.index({
  title: 'text',
  description: 'text',
  skills: 'text',
  category: 'text',
  location: 'text',
});
jobSchema.index({ createdAt: -1 });
jobSchema.index({ skills: 1 });

module.exports = mongoose.model('Job', jobSchema);
