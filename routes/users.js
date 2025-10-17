const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: req.user.phone,
        profilePicture: req.user.profilePicture,
        location: req.user.location,
        preferences: req.user.preferences,
        verification: req.user.verification,
        rating: req.user.rating,
        stats: req.user.stats,
        isActive: req.user.isActive,
        lastLogin: req.user.lastLogin
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('firstName').optional().trim().isLength({ min: 2 }).withMessage('Le prénom doit contenir au moins 2 caractères'),
  body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
  body('phone').optional().matches(/^(\+221|221)?[0-9]{9}$/).withMessage('Numéro de téléphone sénégalais invalide'),
  body('city').optional().isString().withMessage('Ville invalide'),
  body('address').optional().isString().withMessage('Adresse invalide'),
  body('coordinates').optional().isArray({ min: 2, max: 2 }).withMessage('Coordonnées invalides'),
  body('preferences.language').optional().isIn(['fr', 'wo', 'en']).withMessage('Langue invalide'),
  body('preferences.radius').optional().isFloat({ min: 1, max: 100 }).withMessage('Rayon invalide')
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
      firstName,
      lastName,
      phone,
      city,
      address,
      coordinates,
      preferences
    } = req.body;

    // Check if phone is already taken by another user
    if (phone && phone !== req.user.phone) {
      const existingUser = await User.findOne({ phone, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Ce numéro de téléphone est déjà utilisé'
        });
      }
    }

    // Update user
    const updateData = {};
    
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone) updateData.phone = phone;
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };
    
    if (city || address || coordinates) {
      updateData.location = {
        ...req.user.location,
        ...(city && { city }),
        ...(address && { address }),
        ...(coordinates && { coordinates: [coordinates[0], coordinates[1]] })
      };
    }

    Object.assign(req.user, updateData);
    await req.user.save();

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: req.user.phone,
        profilePicture: req.user.profilePicture,
        location: req.user.location,
        preferences: req.user.preferences,
        verification: req.user.verification,
        rating: req.user.rating,
        stats: req.user.stats
      }
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/users/upload-avatar
// @desc    Upload profile picture
// @access  Private
router.post('/upload-avatar', auth, async (req, res) => {
  try {
    // This would integrate with Cloudinary or similar service
    // For now, we'll just return a placeholder
    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'URL de l\'image requise'
      });
    }

    req.user.profilePicture = imageUrl;
    await req.user.save();

    res.json({
      success: true,
      message: 'Photo de profil mise à jour avec succès',
      data: {
        profilePicture: req.user.profilePicture
      }
    });

  } catch (error) {
    console.error('Erreur lors de l\'upload de l\'avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get public user profile
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('firstName lastName profilePicture location.city rating stats createdAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du profil public:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/users/change-password
// @desc    Change password
// @access  Private
router.post('/change-password', auth, [
  body('currentPassword').notEmpty().withMessage('Mot de passe actuel requis'),
  body('newPassword').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères')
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

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Mot de passe modifié avec succès'
    });

  } catch (error) {
    console.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/users/deactivate
// @desc    Deactivate account
// @access  Private
router.post('/deactivate', auth, async (req, res) => {
  try {
    req.user.isActive = false;
    await req.user.save();

    res.json({
      success: true,
      message: 'Compte désactivé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la désactivation du compte:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;