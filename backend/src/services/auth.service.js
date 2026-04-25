const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const env = require('../config/env');

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

/**
 * Register a new user (candidate or recruiter only)
 */
async function registerUser({ email, password, full_name, role }) {
  // Only allow candidate or recruiter during registration
  if (!['candidate', 'recruiter'].includes(role)) {
    const err = new Error('Invalid role for registration');
    err.status = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const { rows } = await query(
    `INSERT INTO users (email, password, full_name, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, full_name, role, avatar_url, created_at`,
    [email, passwordHash, full_name, role]
  );

  return rows[0];
}

/**
 * Login user with email and password
 */
async function loginUser({ email, password }) {
  const { rows } = await query(
    'SELECT id, email, password, full_name, role, avatar_url FROM users WHERE email = $1',
    [email]
  );

  if (rows.length === 0) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const user = rows[0];
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  // Generate tokens
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    env.accessTokenSecret,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    env.refreshTokenSecret,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  // Hash refresh token for storage
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

  await query(
    `INSERT INTO refresh_tokens (token_hash, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [refreshTokenHash, user.id, expiresAt]
  );

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return {
    accessToken,
    refreshToken,
    user: userWithoutPassword
  };
}

/**
 * Refresh access token using refresh token
 */
async function refreshAccessToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, env.refreshTokenSecret);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    // Check if refresh token exists in DB
    const { rows } = await query(
      'SELECT * FROM refresh_tokens WHERE token_hash = $1 AND user_id = $2 AND expires_at > now()',
      [refreshTokenHash, decoded.userId]
    );

    if (rows.length === 0) {
      const err = new Error('Invalid or expired refresh token');
      err.status = 401;
      throw err;
    }

    // Get user
    const userRows = await query(
      'SELECT id, email, full_name, role, avatar_url FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userRows.length === 0) {
      const err = new Error('User not found');
      err.status = 401;
      throw err;
    }

    const user = userRows.rows[0];
    const newAccessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.accessTokenSecret,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    return { accessToken: newAccessToken, user };
  } catch (err) {
    if (err.status) throw err;
    const error = new Error('Invalid or expired refresh token');
    error.status = 401;
    throw error;
  }
}

/**
 * Logout user by invalidating refresh token
 */
async function logout(refreshToken) {
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await query(
    'DELETE FROM refresh_tokens WHERE token_hash = $1',
    [refreshTokenHash]
  );
}

/**
 * Get current user profile
 */
async function getUserProfile(userId) {
  const { rows } = await query(
    'SELECT id, email, full_name, role, avatar_url, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (rows.length === 0) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  return rows[0];
}

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logout,
  getUserProfile
};
