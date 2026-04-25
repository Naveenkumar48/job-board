const notificationsService = require('../services/notifications.service');

/**
 * Get own notifications
 */
async function getAll(req, res, next) {
  try {
    const notifications = await notificationsService.getNotifications(req.user.id);
    res.json(notifications);
  } catch (err) {
    next(err);
  }
}

/**
 * Mark notification as read
 */
async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    const notification = await notificationsService.markAsRead(id, req.user.id);
    res.json({ message: 'Notification marked as read', notification });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, markAsRead };
