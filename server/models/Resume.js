const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, default: '' },
    storageType: {
      type: String,
      enum: ['local', 'cloudinary'],
      default: 'local',
    },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/pdf' },
    extractedText: { type: String, default: '' },
    isPrimary: { type: Boolean, default: true },
    analysis: {
      score: { type: Number, default: 0, min: 0, max: 100 },
      atsScore: { type: Number, default: 0, min: 0, max: 100 },
      summary: { type: String, default: '' },
      extractedSkills: [{ type: String }],
      missingSkills: [{ type: String }],
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      sectionScores: {
        formatting: { type: Number, default: 0 },
        keywords: { type: Number, default: 0 },
        impact: { type: Number, default: 0 },
        experience: { type: Number, default: 0 },
        education: { type: Number, default: 0 },
      },
      targetRole: { type: String, default: '' },
      jobComparison: {
        jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
        jobTitle: { type: String, default: '' },
        matchPercentage: { type: Number, default: 0 },
        matchedSkills: [{ type: String }],
        missingSkills: [{ type: String }],
      },
      analyzedWith: { type: String, default: 'demo' },
      analyzedAt: { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
