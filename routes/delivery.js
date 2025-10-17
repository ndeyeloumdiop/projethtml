const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/delivery/partners
// @desc    Get available delivery partners
// @access  Public
router.get('/partners', async (req, res) => {
  try {
    const partners = [
      {
        id: 'jumia',
        name: 'Jumia Express',
        description: 'Livraison rapide dans toute la ville',
        logo: 'https://example.com/jumia-logo.png',
        estimatedTime: '1-2 jours',
        cost: 1500,
        coverage: ['Dakar', 'Thiès', 'Saint-Louis'],
        isActive: true
      },
      {
        id: 'yobante',
        name: 'Yobante Express',
        description: 'Service de livraison fiable',
        logo: 'https://example.com/yobante-logo.png',
        estimatedTime: '2-3 jours',
        cost: 2000,
        coverage: ['Dakar', 'Thiès', 'Kaolack', 'Ziguinchor'],
        isActive: true
      },
      {
        id: 'manual',
        name: 'Livraison manuelle',
        description: 'Rencontre directe entre vendeur et acheteur',
        logo: 'https://example.com/manual-logo.png',
        estimatedTime: 'À convenir',
        cost: 0,
        coverage: ['Toutes les villes'],
        isActive: true
      }
    ];

    res.json({
      success: true,
      data: partners
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des partenaires:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/delivery/calculate
// @desc    Calculate delivery cost
// @access  Public
router.post('/calculate', [
  body('partner').isIn(['jumia', 'yobante', 'manual']).withMessage('Partenaire invalide'),
  body('fromCity').isString().withMessage('Ville de départ requise'),
  body('toCity').isString().withMessage('Ville d\'arrivée requise'),
  body('weight').optional().isFloat({ min: 0 }).withMessage('Poids invalide'),
  body('dimensions').optional().isObject().withMessage('Dimensions invalides')
], async (req, res) => {
  try {
    const { partner, fromCity, toCity, weight = 1, dimensions } = req.body;

    // Simple cost calculation (in a real app, this would call partner APIs)
    let cost = 0;
    let estimatedTime = '';

    switch (partner) {
      case 'jumia':
        cost = fromCity === toCity ? 1500 : 2500;
        estimatedTime = fromCity === toCity ? '1-2 jours' : '2-3 jours';
        break;
      case 'yobante':
        cost = fromCity === toCity ? 2000 : 3000;
        estimatedTime = fromCity === toCity ? '2-3 jours' : '3-5 jours';
        break;
      case 'manual':
        cost = 0;
        estimatedTime = 'À convenir';
        break;
    }

    // Add weight factor
    if (weight > 5) {
      cost += (weight - 5) * 500;
    }

    res.json({
      success: true,
      data: {
        partner,
        fromCity,
        toCity,
        cost,
        estimatedTime,
        currency: 'XOF'
      }
    });

  } catch (error) {
    console.error('Erreur lors du calcul de livraison:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/delivery/track
// @desc    Track delivery
// @access  Private
router.post('/track', auth, [
  body('trackingNumber').isString().withMessage('Numéro de suivi requis'),
  body('partner').isIn(['jumia', 'yobante']).withMessage('Partenaire invalide')
], async (req, res) => {
  try {
    const { trackingNumber, partner } = req.body;

    // Mock tracking data (in a real app, this would call partner APIs)
    const trackingData = {
      trackingNumber,
      partner,
      status: 'in_transit',
      currentLocation: 'Centre de tri Dakar',
      estimatedDelivery: new Date(Date.now() + 24 * 60 * 60 * 1000),
      timeline: [
        {
          status: 'picked_up',
          location: 'Dakar',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          description: 'Colis récupéré'
        },
        {
          status: 'in_transit',
          location: 'Centre de tri Dakar',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
          description: 'En cours de traitement'
        }
      ]
    };

    res.json({
      success: true,
      data: trackingData
    });

  } catch (error) {
    console.error('Erreur lors du suivi de livraison:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/delivery/coverage
// @desc    Get delivery coverage by city
// @access  Public
router.get('/coverage', async (req, res) => {
  try {
    const coverage = {
      'Dakar': {
        jumia: true,
        yobante: true,
        manual: true
      },
      'Thiès': {
        jumia: true,
        yobante: true,
        manual: true
      },
      'Saint-Louis': {
        jumia: true,
        yobante: false,
        manual: true
      },
      'Kaolack': {
        jumia: false,
        yobante: true,
        manual: true
      },
      'Ziguinchor': {
        jumia: false,
        yobante: true,
        manual: true
      }
    };

    res.json({
      success: true,
      data: coverage
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la couverture:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;