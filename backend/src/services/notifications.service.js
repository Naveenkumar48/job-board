const { query } = require('../config/db');

/**
 * Get notifications for a user (unread first)
 */
async function getNotifications(userId) {
  const { rows } = await query(
    `SELECT * FROM notifications
     WHERE user_id = $1
     ORDER BY read ASC, created_at DESC`,
    [userId]
  );
  return rows;
}

/**
 * Mark notification as read
 */
async function markAsRead(notificationId, userId) {
  const { rows } = await query(
    `UPDATE notifications
     SET read = true
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [notificationId, userId]
  );

  if (rows.length === 0) {
    const err = new Error('Notification not found');
    err.status = 404;
    throw err;
  }

  return rows[0];
}

/**
 * Create a new notification (internal use)
 */
async function createNotification(userId, message, type) {
  const { rows } = await query(
    `INSERT INTO notifications (user_id, message, type)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, message, type]
  );
  return rows[0];
}

module.exports = { getNotifications, markAsRead, createNotification };
