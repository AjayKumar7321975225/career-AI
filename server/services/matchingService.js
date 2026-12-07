const normalizeSkill = (skill = '') => {
  const s = skill.trim().toLowerCase();
  const map = {
    js: 'javascript',
    'react.js': 'react',
    reactjs: 'react',
    'node.js': 'node',
    nodejs: 'node',
    'express.js': 'express',
    expressjs: 'express',
    'next.js': 'nextjs',
    'vue.js': 'vue',
    tailwindcss: 'tailwind css',
    tailwind: 'tailwind css',
    postgres: 'postgresql',
    mongo: 'mongodb',
    'c++': 'cpp',
    ml: 'machine learning',
    dl: 'deep learning',
    'rest apis': 'rest api',
    restful: 'rest api',
    k8s: 'kubernetes',
  };
  return map[s] || s;
};

/**
 * Transparent weighted job recommendation matching algorithm.
 * Weights: Skills (55%), Experience (20%), Location/WorkMode (15%), Preferences/Education (10%)
 */
const calculateJobMatch = (studentProfile, job, resumeSkills = []) => {
  const jobSkills = Array.isArray(job.skills) ? job.skills : [];
  const profileSkills = Array.isArray(studentProfile?.skills) ? studentProfile.skills : [];
  const combinedRaw = [...new Set([...profileSkills, ...resumeSkills])];
  const normalizedStudentSkills = new Set(combinedRaw.map(normalizeSkill));

  const matchedSkills = [];
  const missingSkills = [];

  for (const jSkill of jobSkills) {
    if (normalizedStudentSkills.has(normalizeSkill(jSkill))) {
      matchedSkills.push(jSkill);
    } else {
      missingSkills.push(jSkill);
    }
  }

  // 1. Skills Score (0 - 55)
  const skillRatio = jobSkills.length > 0 ? matchedSkills.length / jobSkills.length : 0.6;
  const skillsScore = Math.round(skillRatio * 55);

  // 2. Experience Score (0 - 20)
  const studentExp = Number(studentProfile?.yearsOfExperience ?? 0);
  const minExp = Number(job.minExperience ?? 0);
  const maxExp = Number(job.maxExperience ?? 5);
  let experienceScore = 10;
  if (studentExp >= minExp && studentExp <= maxExp) {
    experienceScore = 20;
  } else if (studentExp > maxExp) {
    experienceScore = 17;
  } else {
    const gap = minExp - studentExp;
    experienceScore = Math.max(4, Math.round(20 - gap * 5));
  }

  // 3. Location & Work Mode Score (0 - 15)
  let locationScore = 6;
  const jobLoc = (job.location || '').toLowerCase();
  const studentLoc = (studentProfile?.location || '').toLowerCase();
  const preferredLocs = (studentProfile?.preferredLocations || []).map((l) => l.toLowerCase());

  if (job.workMode === 'Remote' || job.jobType === 'Remote') {
    locationScore = 15;
  } else if (
    (studentLoc && (jobLoc.includes(studentLoc) || studentLoc.includes(jobLoc))) ||
    preferredLocs.some((pl) => jobLoc.includes(pl) || pl.includes(jobLoc))
  ) {
    locationScore = 15;
  } else if (job.workMode === 'Hybrid') {
    locationScore = 10;
  }

  // 4. Education & Job Type Preference Score (0 - 10)
  let preferenceScore = 5;
  const preferredTypes = (studentProfile?.preferredJobTypes || []).map((t) => t.toLowerCase());
  const hasDegree = (studentProfile?.education || []).length > 0;
  if (hasDegree) preferenceScore += 3;
  if (preferredTypes.length === 0 || preferredTypes.includes((job.jobType || '').toLowerCase())) {
    preferenceScore += 2;
  }

  const matchPercentage = Math.min(99, Math.max(15, skillsScore + experienceScore + locationScore + preferenceScore));

  // Build transparent explanation
  const reasons = [];
  if (jobSkills.length > 0) {
    reasons.push(`Matches ${matchedSkills.length}/${jobSkills.length} required skills`);
  }
  if (experienceScore >= 17) {
    reasons.push(`Experience (${studentExp} yrs) fits ${job.experienceLevel}`);
  } else {
    reasons.push(`Requires ${job.experienceLevel} experience`);
  }
  if (locationScore === 15) {
    reasons.push(job.workMode === 'Remote' ? 'Remote-friendly role' : `Matches location preference (${job.location})`);
  }

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    breakdown: {
      skillsScore,
      experienceScore,
      locationScore,
      preferenceScore,
    },
    explanation: reasons.join(' • '),
  };
};

module.exports = { calculateJobMatch, normalizeSkill };
