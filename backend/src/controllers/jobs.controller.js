const jobsService = require('../services/jobs.service');

/**
 * Create new job
 */
async function create(req, res, next) {
  try {
    const { company_id, title, description, location, job_type,
            salary_min, salary_max, experience_level, skills_required, status, deadline } = req.body;

    const job = await jobsService.createJob({
      company_id,
      posted_by: req.user.id,
      title,
      description,
      location,
      job_type,
      salary_min: salary_min ? parseInt(salary_min) : null,
      salary_max: salary_max ? parseInt(salary_max) : null,
      experience_level,
      skills_required: skills_required ? (Array.isArray(skills_required) ? skills_required : skills_required.split(',').map(s => s.trim())) : null,
      status: status || 'open',
      deadline: deadline || null
    });

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (err) {
    next(err);
  }
}

/**
 * Get all jobs with filters and pagination
 */
async function getAll(req, res, next) {
  try {
    const filters = {
      search: req.query.search,
      location: req.query.location,
      job_type: req.query.job_type,
      experience_level: req.query.experience_level,
      salary_min: req.query.salary_min ? parseInt(req.query.salary_min) : undefined,
      skills: req.query.skills,
      status: req.query.status || 'open',
      page: req.query.page ? parseInt(req.query.page) : 1,
      limit: req.query.limit ? parseInt(req.query.limit) : 12
    };

    const result = await jobsService.getJobs(filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * Get job by ID
 */
async function getById(req, res, next) {
  try {
    const job = await jobsService.getJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  } catch (err) {
    next(err);
  }
}

/**
 * Update job
 */
async function update(req, res, next) {
  try {
    const updates = req.body;
    const job = await jobsService.updateJob(
      req.params.id,
      req.user.id,
      req.user.role,
      updates
    );
    res.json({ message: 'Job updated successfully', job });
  } catch (err) {
    next(err);
  }
}

/**
 * Delete job
 */
async function deleteJob(req, res, next) {
  try {
    await jobsService.deleteJob(req.params.id, req.user.id, req.user.role);
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * Update job status
 */
async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    const job = await jobsService.updateJobStatus(
      req.params.id,
      req.user.id,
      req.user.role,
      status
    );
    res.json({ message: 'Job status updated successfully', job });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getAll, getById, update, deleteJob, updateStatus };
