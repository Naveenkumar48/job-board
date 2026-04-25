const { query } = require('../config/db');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

/**
 * Create a new job
 */
async function createJob(jobData) {
  const {
    company_id, posted_by, title, description, location, job_type,
    salary_min, salary_max, experience_level, skills_required, status, deadline
  } = jobData;

  const { rows } = await query(
    `INSERT INTO jobs (
      company_id, posted_by, title, description, location, job_type,
      salary_min, salary_max, experience_level, skills_required, status, deadline
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *`,
    [
      company_id, posted_by, title, description, location, job_type,
      salary_min || null, salary_max || null, experience_level || null,
      skills_required || null, status || 'open', deadline || null
    ]
  );

  return rows[0];
}

/**
 * Get jobs with filters and pagination
 */
async function getJobs(filters = {}) {
  const {
    search, location, job_type, experience_level, salary_min,
    skills, status = 'open', page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, posted_by
  } = filters;

  const offset = (page - 1) * limit;
  const queryParams = [];
  const whereClauses = [];

  // Base where clause: status filter
  whereClauses.push(`status = $${queryParams.length + 1}`);
  queryParams.push(status);

  // Filter by poster (for recruiter dashboard)
  if (posted_by) {
    whereClauses.push(`posted_by = $${queryParams.length + 1}`);
    queryParams.push(posted_by);
  }

  // Search filter (full-text)
  if (search) {
    whereClauses.push(`to_tsvector('english', title || ' ' || description) @@ plainto_tsquery('english', $${queryParams.length + 1})`);
    queryParams.push(search);
  }

  // Location filter
  if (location) {
    whereClauses.push(`location ILIKE $${queryParams.length + 1}`);
    queryParams.push(`%${location}%`);
  }

  // Job type filter
  if (job_type) {
    whereClauses.push(`job_type = $${queryParams.length + 1}`);
    queryParams.push(job_type);
  }

  // Experience level filter
  if (experience_level) {
    whereClauses.push(`experience_level = $${queryParams.length + 1}`);
    queryParams.push(experience_level);
  }

  // Salary min filter
  if (salary_min) {
    whereClauses.push(`salary_max >= $${queryParams.length + 1}`);
    queryParams.push(salary_min);
  }

  // Skills filter (array overlap)
  if (skills) {
    const skillsArray = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
    whereClauses.push(`skills_required && $${queryParams.length + 1}::text[]`);
    queryParams.push(skillsArray);
  }

  const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Main query with pagination and total count
  const jobsQuery = `
    SELECT j.*, c.name as company_name, c.logo_url as company_logo,
           COUNT(*) OVER() as total_count
    FROM jobs j
    LEFT JOIN companies c ON j.company_id = c.id
    ${whereSQL}
    ORDER BY j.created_at DESC
    LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
  `;

  queryParams.push(limit, offset);

  const { rows } = await query(jobsQuery, queryParams);

  const total = rows.length > 0 ? parseInt(rows[0].total_count) : 0;
  const pages = Math.ceil(total / limit);

  // Remove total_count from job objects
  const jobs = rows.map(({ total_count, ...job }) => job);

  return {
    jobs,
    total,
    page: parseInt(page),
    pages,
    limit: parseInt(limit)
  };
}

/**
 * Get job by ID with company info
 */
async function getJobById(id) {
  const { rows } = await query(
    `SELECT j.*, c.name as company_name, c.logo_url as company_logo,
            c.website as company_website, c.description as company_description
     FROM jobs j
     LEFT JOIN companies c ON j.company_id = c.id
     WHERE j.id = $1`,
    [id]
  );

  return rows[0] || null;
}

/**
 * Update job (with ownership check for recruiters)
 */
async function updateJob(id, userId, userRole, updates) {
  // First check if job exists and get owner info
  const jobResult = await query('SELECT * FROM jobs WHERE id = $1', [id]);
  if (jobResult.rows.length === 0) {
    const err = new Error('Job not found');
    err.status = 404;
    throw err;
  }

  const job = jobResult.rows[0];

  // Check ownership: admin can update any, recruiter only own
  if (userRole !== 'admin' && job.posted_by !== userId) {
    const err = new Error('Forbidden: You can only update your own jobs');
    err.status = 403;
    throw err;
  }

  // Build update query dynamically
  const updateFields = [];
  const values = [];
  let paramCount = 1;

  const allowedUpdates = [
    'title', 'description', 'location', 'job_type', 'salary_min',
    'salary_max', 'experience_level', 'skills_required', 'status', 'deadline'
  ];

  for (const [key, value] of Object.entries(updates)) {
    if (allowedUpdates.includes(key) && value !== undefined) {
      updateFields.push(`${key} = $${paramCount}`);
      values.push(key === 'skills_required' ? (Array.isArray(value) ? value : value.split(',').map(s => s.trim())) : value);
      paramCount++;
    }
  }

  if (updateFields.length === 0) {
    return job;
  }

  updateFields.push(`updated_at = now()`);
  values.push(id);

  const updateQuery = `
    UPDATE jobs SET ${updateFields.join(', ')}
    WHERE id = $${paramCount}
    RETURNING *
  `;

  const { rows } = await query(updateQuery, values);
  return rows[0];
}

/**
 * Delete job (with ownership check)
 */
async function deleteJob(id, userId, userRole) {
  const jobResult = await query('SELECT * FROM jobs WHERE id = $1', [id]);
  if (jobResult.rows.length === 0) {
    const err = new Error('Job not found');
    err.status = 404;
    throw err;
  }

  const job = jobResult.rows[0];

  if (userRole !== 'admin' && job.posted_by !== userId) {
    const err = new Error('Forbidden: You can only delete your own jobs');
    err.status = 403;
    throw err;
  }

  await query('DELETE FROM jobs WHERE id = $1', [id]);
}

/**
 * Update job status
 */
async function updateJobStatus(id, userId, userRole, status) {
  return updateJob(id, userId, userRole, { status });
}

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  updateJobStatus
};
