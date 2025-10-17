const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    // Mock notifications (in a real app, this would come from a database)
    const notifications = [
      {
        id: '1',
        type: 'transaction',
        title: 'Nouvelle demande d\'achat',
        message: 'Mamadou Diop souhaite acheter votre iPhone 12',
        isRead: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        data: {
          transactionId: '507f1f77bcf86cd799439011',
          itemId: '507f1f77bcf86cd799439012'
        }
      },
      {
        id: '2',
        type: 'message',
        title: 'Nouveau message',
        message: 'Vous avez reçu un message concernant votre transaction',
        isRead: false,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
        data: {
          transactionId: '507f1f77bcf86cd799439011'
        }
      },
      {
        id: '3',
        type: 'delivery',
        title: 'Livraison en cours',
        message: 'Votre commande est en cours de livraison',
        isRead: true,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        data: {
          trackingNumber: 'JUM123456789',
          transactionId: '507f1f77bcf86cd799439013'
        }
      }
    ];

    // Filter unread only if requested
    const filteredNotifications = unreadOnly 
      ? notifications.filter(n => !n.isRead)
      : notifications;

    // Pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedNotifications,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(filteredNotifications.length / parseInt(limit)),
        total: filteredNotifications.length,
        limit: parseInt(limit)
      },
      unreadCount: notifications.filter(n => !n.isRead).length
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    // In a real app, this would update the database
    res.json({
      success: true,
      message: 'Notification marquée comme lue'
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
  try {
    // In a real app, this would update the database
    res.json({
      success: true,
      message: 'Toutes les notifications marquées comme lues'
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour des notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // In a real app, this would delete from database
    res.json({
      success: true,
      message: 'Notification supprimée'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;