const { body } = require('express-validator');
const validate = require('../middleware/validate');
const s3 = require('../config/s3');

/**
 * Get presigned URL for S3 upload
 */
async function getPresignedUrl(req, res, next) {
  try {
    const { filename, contentType } = req.body;

    if (!filename || !contentType) {
      return res.status(400).json({ error: 'filename and contentType are required' });
    }

    // Validate file type (PDF only for resumes)
    if (!contentType.includes('pdf') && !filename.endsWith('.pdf')) {
      return res.status(400).json({ error: 'Only PDF files are allowed' });
    }

    const key = `resumes/${req.user.id}/${Date.now()}_${filename}`;
    const { uploadUrl, fileUrl } = await s3.getPresignedPutUrl(key, contentType);

    res.json({ uploadUrl, fileUrl });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPresignedUrl };
