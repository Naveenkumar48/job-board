const nodemailer = require('nodemailer');
const env = require('../config/env');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpPort === 465, // true for 465, false for other ports
  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
  tls: {
    rejectUnauthorized: env.nodeEnv === 'production'
  }
});

/**
 * Send email (fire-and-forget, errors logged silently)
 * @param {Object} options - { to, subject, text, html? }
 */
function sendEmail(options) {
  const mailOptions = {
    from: env.emailFrom,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  // Fire and forget: don't await, catch errors silently
  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error('Email send failed:', err.message);
    } else {
      console.log('Email sent:', info.messageId);
    }
  });
}

module.exports = { sendEmail };
