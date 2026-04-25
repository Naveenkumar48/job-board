const usersService = require('../services/users.service');

/**
 * Get all users (admin only)
 */
async function getAll(req, res, next) {
  try {
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;

    const result = await usersService.getAllUsers(page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * Update user role (admin only)
 */
async function updateRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await usersService.updateUserRole(id, role);
    res.json({ message: 'Role updated successfully', user });
  } catch (err) {
    next(err);
  }
}

/**
 * Delete user (admin only)
 */
async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    await usersService.deleteUser(id, req.user.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * Get own profile
 */
async function getProfile(req, res, next) {
  try {
    // Reuse auth service's getProfile or users service
    const { rows } = await require('../config/db').query(
      'SELECT id, email, full_name, role, avatar_url, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

/**
 * Update own profile
 */
async function updateProfile(req, res, next) {
  try {
    const { full_name, avatar_url } = req.body;
    const user = await usersService.updateProfile(req.user.id, { full_name, avatar_url });
    res.json({ message: 'Profile updated successfully', user });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, updateRole, deleteUser, getProfile, updateProfile };
