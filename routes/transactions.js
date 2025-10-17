const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Item = require('../models/Item');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/transactions
// @desc    Create new transaction
// @access  Private
router.post('/', auth, [
  body('itemId').isMongoId().withMessage('Objet invalide'),
  body('type').isIn(['sell', 'donate', 'exchange']).withMessage('Type de transaction invalide'),
  body('delivery.method').isIn(['pickup', 'delivery', 'meetup']).withMessage('Méthode de livraison invalide'),
  body('delivery.address').optional().isString().withMessage('Adresse invalide'),
  body('delivery.pickupLocation').optional().isString().withMessage('Lieu de retrait invalide'),
  body('delivery.meetupLocation').optional().isString().withMessage('Lieu de rencontre invalide'),
  body('delivery.scheduledDate').optional().isISO8601().withMessage('Date invalide'),
  body('exchangeItemId').optional().isMongoId().withMessage('Objet d\'échange invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const {
      itemId,
      type,
      delivery,
      exchangeItemId,
      message
    } = req.body;

    // Get item
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Objet non trouvé'
      });
    }

    // Check if user is not the seller
    if (item.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas acheter votre propre objet'
      });
    }

    // Check if item is available
    if (item.availability.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Cet objet n\'est plus disponible'
      });
    }

    // Check if exchange item exists (for exchange transactions)
    let exchangeItem = null;
    if (type === 'exchange' && exchangeItemId) {
      exchangeItem = await Item.findById(exchangeItemId);
      if (!exchangeItem) {
        return res.status(404).json({
          success: false,
          message: 'Objet d\'échange non trouvé'
        });
      }
      if (exchangeItem.seller.toString() !== req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez échanger qu\'avec vos propres objets'
        });
      }
    }

    // Create transaction
    const transaction = new Transaction({
      item: itemId,
      seller: item.seller,
      buyer: req.user._id,
      type,
      price: type === 'donate' ? { amount: 0, currency: 'XOF' } : item.price,
      exchangeItem: exchangeItemId,
      delivery: {
        method: delivery.method,
        address: delivery.address,
        pickupLocation: delivery.pickupLocation,
        meetupLocation: delivery.meetupLocation,
        scheduledDate: delivery.scheduledDate,
        partner: delivery.partner || 'manual',
        cost: delivery.cost || 0
      }
    });

    // Add initial message if provided
    if (message) {
      transaction.messages.push({
        sender: req.user._id,
        message,
        isSystem: false
      });
    }

    // Add system message
    transaction.messages.push({
      sender: req.user._id,
      message: `Demande de ${type === 'sell' ? 'achat' : type === 'donate' ? 'don' : 'échange'} créée`,
      isSystem: true
    });

    await transaction.save();

    // Update item status to reserved
    item.availability.status = 'reserved';
    item.availability.reservedBy = req.user._id;
    item.availability.reservedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await item.save();

    // Populate and return
    await transaction.populate([
      { path: 'item', select: 'title images price condition' },
      { path: 'seller', select: 'firstName lastName location.city' },
      { path: 'buyer', select: 'firstName lastName location.city' },
      { path: 'exchangeItem', select: 'title images price condition' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Transaction créée avec succès',
      data: transaction
    });

  } catch (error) {
    console.error('Erreur lors de la création de la transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/transactions
// @desc    Get user's transactions
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, type } = req.query;

    const filter = {
      $or: [
        { seller: req.user._id },
        { buyer: req.user._id }
      ]
    };

    if (status) filter.status = status;
    if (type) filter.type = type;

    const transactions = await Transaction.find(filter)
      .populate('item', 'title images price condition')
      .populate('seller', 'firstName lastName location.city')
      .populate('buyer', 'firstName lastName location.city')
      .populate('exchangeItem', 'title images price condition')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/transactions/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      $or: [
        { seller: req.user._id },
        { buyer: req.user._id }
      ]
    })
    .populate('item', 'title images price condition seller')
    .populate('seller', 'firstName lastName location.city phone')
    .populate('buyer', 'firstName lastName location.city phone')
    .populate('exchangeItem', 'title images price condition')
    .populate('messages.sender', 'firstName lastName');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction non trouvée'
      });
    }

    res.json({
      success: true,
      data: transaction
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/transactions/:id/status
// @desc    Update transaction status
// @access  Private
router.put('/:id/status', auth, [
  body('status').isIn(['accepted', 'rejected', 'in_progress', 'completed', 'cancelled']).withMessage('Statut invalide'),
  body('description').optional().isString().withMessage('Description invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { status, description } = req.body;

    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction non trouvée'
      });
    }

    // Check if user is seller or buyer
    if (transaction.seller.toString() !== req.user._id.toString() && 
        transaction.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Update status
    await transaction.updateStatus(status, description, req.user._id);

    // Update item status if needed
    if (status === 'accepted') {
      const item = await Item.findById(transaction.item);
      if (item) {
        item.availability.status = 'sold';
        await item.save();
      }
    } else if (status === 'rejected' || status === 'cancelled') {
      const item = await Item.findById(transaction.item);
      if (item) {
        item.availability.status = 'available';
        item.availability.reservedBy = undefined;
        item.availability.reservedUntil = undefined;
        await item.save();
      }
    }

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: transaction
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/transactions/:id/messages
// @desc    Add message to transaction
// @access  Private
router.post('/:id/messages', auth, [
  body('message').trim().isLength({ min: 1, max: 500 }).withMessage('Message invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Message invalide',
        errors: errors.array()
      });
    }

    const { message } = req.body;

    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction non trouvée'
      });
    }

    // Check if user is seller or buyer
    if (transaction.seller.toString() !== req.user._id.toString() && 
        transaction.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    await transaction.addMessage(req.user._id, message);

    res.json({
      success: true,
      message: 'Message ajouté avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout du message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/transactions/:id/rate
// @desc    Rate transaction participant
// @access  Private
router.post('/:id/rate', auth, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Note invalide'),
  body('comment').optional().isLength({ max: 200 }).withMessage('Commentaire trop long'),
  body('target').isIn(['seller', 'buyer']).withMessage('Cible invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { rating, comment, target } = req.body;

    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction non trouvée'
      });
    }

    // Check if user is participant
    if (transaction.seller.toString() !== req.user._id.toString() && 
        transaction.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Check if transaction is completed
    if (transaction.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'La transaction doit être terminée pour être notée'
      });
    }

    // Check if already rated
    const existingRating = transaction.ratings[target];
    if (existingRating && existingRating.ratedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Déjà noté'
      });
    }

    await transaction.addRating(req.user._id, rating, comment, target);

    // Update user rating
    const targetUserId = target === 'seller' ? transaction.seller : transaction.buyer;
    const targetUser = await User.findById(targetUserId);
    
    if (targetUser) {
      const allTransactions = await Transaction.find({
        $or: [
          { seller: targetUserId, 'ratings.seller.ratedBy': { $exists: true } },
          { buyer: targetUserId, 'ratings.buyer.ratedBy': { $exists: true } }
        ]
      });

      const ratings = [];
      allTransactions.forEach(t => {
        if (t.ratings.seller && t.ratings.seller.ratedBy) {
          ratings.push(t.ratings.seller.rating);
        }
        if (t.ratings.buyer && t.ratings.buyer.ratedBy) {
          ratings.push(t.ratings.buyer.rating);
        }
      });

      targetUser.rating.average = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      targetUser.rating.count = ratings.length;
      await targetUser.save();
    }

    res.json({
      success: true,
      message: 'Note ajoutée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout de la note:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;