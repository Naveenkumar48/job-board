const { query } = require('../config/db');

/**
 * Create a new company
 */
async function createCompany(companyData) {
  const { name, logo_url, website, description, owner_id } = companyData;

  const { rows } = await query(
    `INSERT INTO companies (name, logo_url, website, description, owner_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, logo_url || null, website || null, description || null, owner_id]
  );

  return rows[0];
}

/**
 * Get all companies (public list)
 */
async function getAllCompanies() {
  const { rows } = await query(
    `SELECT c.*, COUNT(j.id) as open_jobs_count
     FROM companies c
     LEFT JOIN jobs j ON c.id = j.company_id AND j.status = 'open'
     GROUP BY c.id
     ORDER BY c.name ASC`
  );

  return rows;
}

/**
 * Get company by ID with open jobs
 */
async function getCompanyById(id) {
  const companyResult = await query(
    'SELECT * FROM companies WHERE id = $1',
    [id]
  );

  if (companyResult.rows.length === 0) {
    return null;
  }

  const company = companyResult.rows[0];

  // Get open jobs for this company
  const jobsResult = await query(
    `SELECT id, title, location, job_type, salary_min, salary_max, experience_level, created_at
     FROM jobs
     WHERE company_id = $1 AND status = 'open'
     ORDER BY created_at DESC`,
    [id]
  );

  company.jobs = jobsResult.rows;
  return company;
}

/**
 * Update company (owner recruiter or admin only)
 */
async function updateCompany(id, userId, userRole, updates) {
  // Check if company exists
  const companyResult = await query('SELECT * FROM companies WHERE id = $1', [id]);
  if (companyResult.rows.length === 0) {
    const err = new Error('Company not found');
    err.status = 404;
    throw err;
  }

  const company = companyResult.rows[0];

  // Check ownership: admin can update any, recruiter only own
  if (userRole !== 'admin' && company.owner_id !== userId) {
    const err = new Error('Forbidden: You can only update your own company');
    err.status = 403;
    throw err;
  }

  // Build update query
  const allowedUpdates = ['name', 'logo_url', 'website', 'description'];
  const updateFields = [];
  const values = [];
  let paramCount = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedUpdates.includes(key) && value !== undefined) {
      updateFields.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    }
  }

  if (updateFields.length === 0) {
    return company;
  }

  updateFields.push(`updated_at = now()`);
  values.push(id);

  const updateQuery = `
    UPDATE companies SET ${updateFields.join(', ')}
    WHERE id = $${paramCount}
    RETURNING *
  `;

  const { rows } = await query(updateQuery, values);
  return rows[0];
}

module.exports = { createCompany, getAllCompanies, getCompanyById, updateCompany };
