const Company = require('../models/Company');
const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/companies
const getCompanies = asyncHandler(async (req, res) => {
  const { q = '', industry = '' } = req.query;
  const filter = {};
  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { industry: regex }, { headquarters: regex }];
  }
  if (industry && industry !== 'all') {
    filter.industry = new RegExp(industry.trim(), 'i');
  }

  const companies = await Company.find(filter).sort({ isVerified: -1, createdAt: -1 }).lean();
  const counts = await Job.aggregate([
    { $match: { status: 'active', moderationStatus: 'approved' } },
    { $group: { _id: '$company', openJobs: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.openJobs]));

  res.json({
    success: true,
    companies: companies.map((c) => ({
      ...c,
      openJobs: countMap.get(c._id.toString()) || 0,
    })),
  });
});

// GET /api/companies/:id
const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).lean();
  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  const jobs = await Job.find({
    company: company._id,
    status: 'active',
    moderationStatus: 'approved',
  })
    .populate('company', 'name logo industry')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, company, jobs });
});

module.exports = { getCompanies, getCompanyById };
