const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Item = require('../models/Item');
const Category = require('../models/Category');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/items
// @desc    Get items with filters and pagination
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide'),
  query('category').optional().isMongoId().withMessage('Catégorie invalide'),
  query('type').optional().isIn(['sell', 'donate', 'exchange']).withMessage('Type invalide'),
  query('city').optional().isString().withMessage('Ville invalide'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Prix minimum invalide'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Prix maximum invalide'),
  query('condition').optional().isIn(['Neuf', 'Très bon état', 'Bon état', 'État correct', 'Usé']).withMessage('État invalide'),
  query('search').optional().isString().withMessage('Recherche invalide'),
  query('lat').optional().isFloat().withMessage('Latitude invalide'),
  query('lng').optional().isFloat().withMessage('Longitude invalide'),
  query('radius').optional().isFloat({ min: 0, max: 100 }).withMessage('Rayon invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Paramètres invalides',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 20,
      category,
      type,
      city,
      minPrice,
      maxPrice,
      condition,
      search,
      lat,
      lng,
      radius = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {
      isActive: true,
      'availability.status': { $in: ['available', 'reserved'] }
    };

    if (category) filter.category = category;
    if (type) filter.type = type;
    if (city) filter['location.city'] = city;
    if (condition) filter.condition = condition;
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter['price.amount'] = {};
      if (minPrice !== undefined) filter['price.amount'].$gte = parseFloat(minPrice);
      if (maxPrice !== undefined) filter['price.amount'].$lte = parseFloat(maxPrice);
    }

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Geospatial filter
    if (lat && lng) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const items = await Item.find(filter)
      .populate('category', 'name nameWolof nameEnglish icon color')
      .populate('seller', 'firstName lastName rating rating.count location.city')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Item.countDocuments(filter);

    res.json({
      success: true,
      data: items,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des objets:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/items/:id
// @desc    Get single item
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('category', 'name nameWolof nameEnglish icon color')
      .populate('seller', 'firstName lastName rating rating.count location.city stats')
      .populate('availability.reservedBy', 'firstName lastName');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Objet non trouvé'
      });
    }

    // Increment view count
    await item.incrementViews();

    res.json({
      success: true,
      data: item
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'objet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/items
// @desc    Create new item
// @access  Private
router.post('/', auth, [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Le titre doit contenir entre 5 et 100 caractères'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('La description doit contenir entre 10 et 1000 caractères'),
  body('category').isMongoId().withMessage('Catégorie invalide'),
  body('condition').isIn(['Neuf', 'Très bon état', 'Bon état', 'État correct', 'Usé']).withMessage('État invalide'),
  body('type').isIn(['sell', 'donate', 'exchange']).withMessage('Type invalide'),
  body('price.amount').optional().isFloat({ min: 0 }).withMessage('Prix invalide'),
  body('images').isArray({ min: 1 }).withMessage('Au moins une image est requise'),
  body('delivery.available').isBoolean().withMessage('Disponibilité livraison invalide'),
  body('delivery.methods').optional().isArray().withMessage('Méthodes de livraison invalides')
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
      title,
      description,
      category,
      subcategory,
      condition,
      type,
      price,
      images,
      delivery,
      tags = []
    } = req.body;

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    // Validate price for sell/exchange
    if ((type === 'sell' || type === 'exchange') && (!price || !price.amount)) {
      return res.status(400).json({
        success: false,
        message: 'Le prix est requis pour la vente ou l\'échange'
      });
    }

    // Create item
    const item = new Item({
      title,
      description,
      category,
      subcategory,
      condition,
      type,
      price: type === 'donate' ? { amount: 0, currency: 'XOF', negotiable: false } : price,
      images: images.map((img, index) => ({
        url: img.url,
        publicId: img.publicId,
        isMain: index === 0,
        order: index
      })),
      seller: req.user._id,
      location: {
        coordinates: req.user.location.coordinates,
        address: req.user.location.address,
        city: req.user.location.city,
        region: req.user.location.region
      },
      delivery: {
        available: delivery.available || false,
        methods: delivery.methods || ['pickup'],
        cost: delivery.cost || 0,
        estimatedTime: delivery.estimatedTime,
        partner: delivery.partner || 'manual'
      },
      tags: tags.map(tag => tag.toLowerCase().trim())
    });

    await item.save();

    // Update category item count
    await categoryExists.incrementItemCount();

    // Populate and return
    await item.populate('category', 'name nameWolof nameEnglish icon color');
    await item.populate('seller', 'firstName lastName rating rating.count location.city');

    res.status(201).json({
      success: true,
      message: 'Objet créé avec succès',
      data: item
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'objet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/items/:id
// @desc    Update item
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Objet non trouvé'
      });
    }

    // Check ownership
    if (item.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['title', 'description', 'condition', 'price', 'images', 'delivery', 'tags'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    Object.assign(item, updates);
    await item.save();

    res.json({
      success: true,
      message: 'Objet mis à jour avec succès',
      data: item
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'objet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/items/:id
// @desc    Delete item
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Objet non trouvé'
      });
    }

    // Check ownership
    if (item.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Soft delete
    item.isActive = false;
    await item.save();

    // Update category item count
    await Category.findByIdAndUpdate(item.category, { $inc: { itemCount: -1 } });

    res.json({
      success: true,
      message: 'Objet supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de l\'objet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/items/:id/like
// @desc    Like/unlike item
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Objet non trouvé'
      });
    }

    const isLiked = item.isLikedBy(req.user._id);
    
    if (isLiked) {
      await item.removeLike(req.user._id);
    } else {
      await item.addLike(req.user._id);
    }

    res.json({
      success: true,
      message: isLiked ? 'Objet retiré des favoris' : 'Objet ajouté aux favoris',
      liked: !isLiked,
      likeCount: item.likeCount
    });

  } catch (error) {
    console.error('Erreur lors du like:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/items/user/:userId
// @desc    Get user's items
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const filter = {
      seller: req.params.userId,
      isActive: true
    };

    if (type) filter.type = type;

    const items = await Item.find(filter)
      .populate('category', 'name nameWolof nameEnglish icon color')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Item.countDocuments(filter);

    res.json({
      success: true,
      data: items,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des objets de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;