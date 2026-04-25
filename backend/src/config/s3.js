const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const env = require('./env');

const s3Client = new S3Client({
  region: env.awsRegion,
  credentials: {
    accessKeyId: env.awsAccessKeyId,
    secretAccessKey: env.awsSecretAccessKey,
  },
});

/**
 * Upload file to S3
 * @param {Buffer} fileBuffer - File content
 * @param {string} key - S3 key (path)
 * @param {string} contentType - MIME type
 * @returns {Promise<string>} - S3 URL
 */
async function uploadFile(fileBuffer, key, contentType) {
  const command = new PutObjectCommand({
    Bucket: env.awsS3Bucket,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return `https://${env.awsS3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;
}

/**
 * Delete file from S3
 * @param {string} key - S3 key
 */
async function deleteObject(key) {
  const command = new DeleteObjectCommand({
    Bucket: env.awsS3Bucket,
    Key: key,
  });

  await s3Client.send(command);
}

/**
 * Generate presigned URL for PUT upload
 * @param {string} key - S3 key
 * @param {string} contentType - MIME type
 * @returns {Promise<{uploadUrl: string, fileUrl: string}>}
 */
async function getPresignedPutUrl(key, contentType) {
  const command = new PutObjectCommand({
    Bucket: env.awsS3Bucket,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 }); // 5 min
  const fileUrl = `https://${env.awsS3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;

  return { uploadUrl, fileUrl };
}

module.exports = { s3Client, uploadFile, deleteObject, getPresignedPutUrl };
