const { query } = require('../config/db');
const env = require('../config/env');
const emailService = require('./email.service');

/**
 * Create new application
 */
async function createApplication({ job_id, candidate_id, resume_url, cover_letter }) {
  try {
    const { rows } = await query(
      `INSERT INTO applications (job_id, candidate_id, resume_url, cover_letter)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [job_id, candidate_id, resume_url, cover_letter || null]
    );

    const application = rows[0];

    // Get job and company info for notification
    const jobInfo = await query(
      `SELECT j.title, c.name as company_name, c.id as company_id
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.id = $1`,
      [job_id]
    );

    if (jobInfo.rows.length > 0) {
      // Notify recruiter about new application
      const job = jobInfo.rows[0];
      const recruiter = await query(
        'SELECT email FROM users WHERE id = (SELECT posted_by FROM jobs WHERE id = $1)',
        [job_id]
      );

      if (recruiter.rows.length > 0) {
        emailService.sendEmail({
          to: recruiter.rows[0].email,
          subject: `New application for ${job.title}`,
          text: `A new candidate has applied for ${job.title} at ${job.company_name}. View in your dashboard.`
        }).catch(err => console.error('Failed to send application notification:', err));
      }
    }

    return application;
  } catch (err) {
    if (err.code === '23505') { // Unique violation (already applied)
      const error = new Error('You have already applied to this job');
      error.status = 409;
      throw error;
    }
    throw err;
  }
}

/**
 * Get own applications (for candidate)
 */
async function getMyApplications(candidate_id) {
  const { rows } = await query(
    `SELECT a.*, j.title as job_title, j.location, j.job_type, j.salary_min, j.salary_max,
            c.name as company_name, c.logo_url as company_logo
     FROM applications a
     JOIN jobs j ON a.job_id = j.id
     LEFT JOIN companies c ON j.company_id = c.id
     WHERE a.candidate_id = $1
     ORDER BY a.applied_at DESC`,
    [candidate_id]
  );

  return rows;
}

/**
 * Get applications for a job (grouped by stage for Kanban)
 */
async function getApplicationsByJobId(jobId, userId, userRole) {
  // First check if job exists and verify permission for recruiters
  const jobResult = await query('SELECT * FROM jobs WHERE id = $1', [jobId]);
  if (jobResult.rows.length === 0) {
    const err = new Error('Job not found');
    err.status = 404;
    throw err;
  }

  const job = jobResult.rows[0];

  // Recruiters can only view applications for their own jobs
  if (userRole === 'recruiter' && job.posted_by !== userId) {
    const err = new Error('Forbidden: You can only view applications for your own jobs');
    err.status = 403;
    throw err;
  }

  // Get all applications grouped by stage
  const { rows } = await query(
    `SELECT a.*, u.full_name as candidate_name, u.email as candidate_email,
            j.title as job_title, c.name as company_name
     FROM applications a
     JOIN users u ON a.candidate_id = u.id
     JOIN jobs j ON a.job_id = j.id
     LEFT JOIN companies c ON j.company_id = c.id
     WHERE a.job_id = $1
     ORDER BY a.applied_at DESC`,
    [jobId]
  );

  // Group by stage
  const stages = ['applied', 'screening', 'interview', 'technical', 'offer', 'rejected', 'hired'];
  const grouped = {};
  for (const stage of stages) {
    grouped[stage] = rows.filter(app => app.stage === stage);
  }

  return { applications: rows, grouped };
}

/**
 * Update application stage
 */
async function updateApplicationStage(id, userId, userRole, { stage, notes }) {
  // Get application with job info
  const appResult = await query(
    `SELECT a.*, j.title as job_title, j.posted_by, c.name as company_name
     FROM applications a
     JOIN jobs j ON a.job_id = j.id
     LEFT JOIN companies c ON j.company_id = c.id
     WHERE a.id = $1`,
    [id]
  );

  if (appResult.rows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    throw err;
  }

  const application = appResult.rows[0];

  // Check permission
  if (userRole === 'recruiter' && application.posted_by !== userId) {
    const err = new Error('Forbidden: You can only update applications for your own jobs');
    err.status = 403;
    throw err;
  }

  // Update stage
  const { rows } = await query(
    `UPDATE applications
     SET stage = $1, recruiter_notes = $2, updated_at = now()
     WHERE id = $3
     RETURNING *`,
    [stage, notes || null, id]
  );

  // Insert into pipeline_stages
  await query(
    `INSERT INTO pipeline_stages (application_id, stage, changed_by, notes)
     VALUES ($1, $2, $3, $4)`,
    [id, stage, userId, notes || null]
  );

  // Send email notification to candidate
  const candidate = await query('SELECT email, full_name FROM users WHERE id = $1', [application.candidate_id]);
  if (candidate.rows.length > 0) {
    const candidateEmail = candidate.rows[0].email;
    const candidateName = candidate.rows[0].full_name;
    emailService.sendEmail({
      to: candidateEmail,
      subject: `Application update: ${application.job_title}`,
      text: `Hi ${candidateName},\n\nYour application for ${application.job_title} at ${application.company_name} has moved to ${stage}.`
    }).catch(err => console.error('Failed to send stage change email:', err));
  }

  return rows[0];
}

/**
 * Get application by ID
 */
async function getApplicationById(id, userId, userRole) {
  const { rows } = await query(
    `SELECT a.*, j.title as job_title, j.posted_by, j.description as job_description,
            c.name as company_name, c.logo_url as company_logo,
            u.full_name as candidate_name, u.email as candidate_email
     FROM applications a
     JOIN jobs j ON a.job_id = j.id
     LEFT JOIN companies c ON j.company_id = c.id
     JOIN users u ON a.candidate_id = u.id
     WHERE a.id = $1`,
    [id]
  );

  if (rows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    throw err;
  }

  const application = rows[0];

  // Check permission: candidate (own app), recruiter (job owner), admin
  if (userRole === 'candidate' && application.candidate_id !== userId) {
    const err = new Error('Forbidden: You can only view your own applications');
    err.status = 403;
    throw err;
  }

  if (userRole === 'recruiter' && application.posted_by !== userId) {
    const err = new Error('Forbidden: You can only view applications for your own jobs');
    err.status = 403;
    throw err;
  }

  return application;
}

/**
 * Delete application
 */
async function deleteApplication(id, userId, userRole) {
  const appResult = await query(
    `SELECT a.*, j.posted_by FROM applications a
     JOIN jobs j ON a.job_id = j.id
     WHERE a.id = $1`,
    [id]
  );

  if (appResult.rows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    throw err;
  }

  const application = appResult.rows[0];

  // Check permission: candidate (own app) or admin
  if (userRole === 'candidate' && application.candidate_id !== userId) {
    const err = new Error('Forbidden: You can only delete your own applications');
    err.status = 403;
    throw err;
  }

  if (userRole !== 'admin' && userRole !== 'candidate') {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }

  // Delete resume from S3
  if (application.resume_url) {
    try {
      const s3 = require('../config/s3');
      const url = new URL(application.resume_url);
      const key = url.pathname.substring(1); // Remove leading slash
      await s3.deleteObject(key);
    } catch (err) {
      console.error('Failed to delete resume from S3:', err);
    }
  }

  await query('DELETE FROM applications WHERE id = $1', [id]);
}

module.exports = {
  createApplication,
  getMyApplications,
  getApplicationsByJobId,
  updateApplicationStage,
  getApplicationById,
  deleteApplication
};
