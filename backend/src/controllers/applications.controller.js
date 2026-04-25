const multer = require('multer');
const s3 = require('../config/s3');
const env = require('../config/env');
const applicationsService = require('../services/applications.service');
const fs = require('fs');
const path = require('path');

// Configure multer for memory storage (for S3 upload)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf' && !file.originalname.endsWith('.pdf')) {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  }
}).single('resume'); // Field name 'resume'

// Check if S3 is properly configured
function isS3Configured() {
  return env.awsAccessKeyId &&
         env.awsSecretAccessKey &&
         env.awsS3Bucket &&
         env.awsAccessKeyId !== 'your-key' &&
         env.awsSecretAccessKey !== 'your-secret' &&
         env.awsS3Bucket !== 'your-bucket';
}

// Save file locally (fallback for development)
function saveFileLocally(fileBuffer, userId, originalname) {
  const resumesDir = path.join(__dirname, '../../uploads/resumes', userId);
  fs.mkdirSync(resumesDir, { recursive: true });

  const filename = `${Date.now()}_${originalname}`;
  const filepath = path.join(resumesDir, filename);
  fs.writeFileSync(filepath, fileBuffer);

  return `/uploads/resumes/${userId}/${filename}`;
}

/**
 * Create new application (with resume upload)
 */
async function create(req, res, next) {
  // Handle file upload with multer
  upload(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }

    try {
      const { job_id, cover_letter } = req.body;

      if (!job_id) {
        return res.status(400).json({ error: 'job_id is required' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'Resume file is required' });
      }

      let resumeUrl;

      // Try S3 first if configured
      if (isS3Configured()) {
        try {
          const key = `resumes/${req.user.id}/${Date.now()}_${req.file.originalname}`;
          resumeUrl = await s3.uploadFile(req.file.buffer, key, req.file.mimetype);
        } catch (s3Error) {
          console.error('S3 upload failed, falling back to local storage:', s3Error.message);
          // Fall through to local storage
        }
      }

      // Use local storage if S3 is not configured or S3 upload failed
      if (!resumeUrl) {
        resumeUrl = saveFileLocally(req.file.buffer, req.user.id, req.file.originalname);
      }

      // Create application
      const application = await applicationsService.createApplication({
        job_id,
        candidate_id: req.user.id,
        resume_url: resumeUrl,
        cover_letter
      });

      res.status(201).json({ message: 'Application submitted successfully', application });
    } catch (err) {
      next(err);
    }
  });
}

/**
 * Get own applications (candidate)
 */
async function getMine(req, res, next) {
  try {
    const applications = await applicationsService.getMyApplications(req.user.id);
    res.json(applications);
  } catch (err) {
    next(err);
  }
}

/**
 * Get applications for a job (grouped by stage for Kanban)
 */
async function getByJobId(req, res, next) {
  try {
    const { jobId } = req.params;
    const result = await applicationsService.getApplicationsByJobId(
      jobId,
      req.user.id,
      req.user.role
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * Update application stage
 */
async function updateStage(req, res, next) {
  try {
    const { id } = req.params;
    const { stage, notes } = req.body;

    const application = await applicationsService.updateApplicationStage(
      id,
      req.user.id,
      req.user.role,
      { stage, notes }
    );

    res.json({ message: 'Application stage updated successfully', application });
  } catch (err) {
    next(err);
  }
}

/**
 * Get application by ID
 */
async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const application = await applicationsService.getApplicationById(
      id,
      req.user.id,
      req.user.role
    );
    res.json(application);
  } catch (err) {
    next(err);
  }
}

/**
 * Delete application
 */
async function deleteApplication(req, res, next) {
  try {
    const { id } = req.params;
    await applicationsService.deleteApplication(id, req.user.id, req.user.role);
    res.json({ message: 'Application deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getMine, getByJobId, updateStage, getById, deleteApplication, upload };
