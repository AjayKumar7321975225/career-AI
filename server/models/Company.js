const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: { type: String, default: '' },
    industry: { type: String, trim: true, default: 'Technology' },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
      default: '51-200',
    },
    website: { type: String, trim: true, default: '' },
    headquarters: { type: String, trim: true, default: 'Bengaluru, India' },
    locations: [{ type: String, trim: true }],
    description: { type: String, trim: true, default: '' },
    culture: { type: String, trim: true, default: '' },
    benefits: [{ type: String, trim: true }],
    techStack: [{ type: String, trim: true }],
    foundedYear: { type: Number },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

companySchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    this.slug =
      this.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

module.exports = mongoose.model('Company', companySchema);
