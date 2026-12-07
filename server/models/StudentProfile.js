const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, trim: true, default: '' },
    startYear: { type: String, trim: true, default: '' },
    endYear: { type: String, trim: true, default: '' },
    grade: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: '' },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    techStack: [{ type: String, trim: true }],
    link: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '', maxlength: 1500 },
    phone: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    preferredLocations: [{ type: String, trim: true }],
    preferredJobTypes: [{ type: String, trim: true }],
    preferredRoles: [{ type: String, trim: true }],
    expectedSalary: { type: Number, default: 0 },
    yearsOfExperience: { type: Number, default: 0, min: 0 },
    skills: [{ type: String, trim: true }],
    education: [educationSchema],
    experience: [experienceSchema],
    projects: [projectSchema],
    certifications: [{ type: String, trim: true }],
    portfolioUrl: { type: String, trim: true, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
    activeResume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    profileCompletion: { type: Number, default: 20, min: 0, max: 100 },
    searchHistory: [
      {
        query: { type: String, trim: true },
        location: { type: String, trim: true },
        category: { type: String, trim: true },
        searchedAt: { type: Date, default: Date.now },
      },
    ],
    recentlyViewedJobs: [
      {
        job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

studentProfileSchema.methods.calculateCompletion = function () {
  let score = 15; // Base account registration
  if (this.headline) score += 10;
  if (this.bio) score += 10;
  if (this.location) score += 10;
  if (this.skills && this.skills.length >= 3) score += 15;
  else if (this.skills && this.skills.length > 0) score += 8;
  if (this.education && this.education.length > 0) score += 15;
  if ((this.experience && this.experience.length > 0) || (this.projects && this.projects.length > 0)) score += 10;
  if (this.activeResume) score += 10;
  if (this.linkedinUrl || this.githubUrl || this.portfolioUrl) score += 5;
  this.profileCompletion = Math.min(100, score);
  return this.profileCompletion;
};

studentProfileSchema.index({ skills: 1 });
studentProfileSchema.index({ location: 1 });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
