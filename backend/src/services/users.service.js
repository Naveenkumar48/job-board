const { query } = require('../config/db');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

/**
 * Get all users (paginated, admin only)
 */
async function getAllUsers(page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) {
  const offset = (page - 1) * limit;

  const { rows } = await query(
    `SELECT id, email, full_name, role, avatar_url, created_at, COUNT(*) OVER() as total_count
     FROM users
     ORDER BY created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  const total = rows.length > 0 ? parseInt(rows[0].total_count) : 0;
  const pages = Math.ceil(total / limit);

  const users = rows.map(({ total_count, password, ...user }) => user);

  return { users, total, page: parseInt(page), pages, limit: parseInt(limit) };
}

/**
 * Update user role (admin only)
 */
async function updateUserRole(userId, newRole) {
  if (!['candidate', 'recruiter', 'admin'].includes(newRole)) {
    const err = new Error('Invalid role');
    err.status = 400;
    throw err;
  }

  const { rows } = await query(
    `UPDATE users SET role = $1, updated_at = now()
     WHERE id = $2
     RETURNING id, email, full_name, role, avatar_url`,
    [newRole, userId]
  );

  if (rows.length === 0) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  return rows[0];
}

/**
 * Delete user (admin only, prevent self-deletion)
 */
async function deleteUser(id, requestingUserId) {
  if (id === requestingUserId) {
    const err = new Error('Cannot delete your own account');
    err.status = 400;
    throw err;
  }

  const { rows } = await query(
    'DELETE FROM users WHERE id = $1 RETURNING id',
    [id]
  );

  if (rows.length === 0) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
}

/**
 * Update own profile
 */
async function updateProfile(userId, updates) {
  const allowedUpdates = ['full_name', 'avatar_url'];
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
    const err = new Error('No valid updates provided');
    err.status = 400;
    throw err;
  }

  updateFields.push(`updated_at = now()`);
  values.push(userId);

  const updateQuery = `
    UPDATE users SET ${updateFields.join(', ')}
    WHERE id = $${paramCount}
    RETURNING id, email, full_name, role, avatar_url
  `;

  const { rows } = await query(updateQuery, values);
  return rows[0];
}

module.exports = { getAllUsers, updateUserRole, deleteUser, updateProfile };
