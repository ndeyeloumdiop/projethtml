const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La catégorie est requise']
  },
  subcategory: {
    type: String,
    trim: true
  },
  condition: {
    type: String,
    required: [true, 'L\'état de l\'objet est requis'],
    enum: {
      values: ['Neuf', 'Très bon état', 'Bon état', 'État correct', 'Usé'],
      message: 'État invalide'
    }
  },
  type: {
    type: String,
    required: [true, 'Le type de transaction est requis'],
    enum: {
      values: ['sell', 'donate', 'exchange'],
      message: 'Type de transaction invalide'
    }
  },
  price: {
    amount: {
      type: Number,
      required: function() {
        return this.type === 'sell' || this.type === 'exchange';
      },
      min: [0, 'Le prix ne peut pas être négatif']
    },
    currency: {
      type: String,
      default: 'XOF',
      enum: ['XOF', 'EUR', 'USD']
    },
    negotiable: {
      type: Boolean,
      default: true
    }
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    publicId: String,
    isMain: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le vendeur est requis']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    region: {
      type: String,
      required: true
    }
  },
  availability: {
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold', 'donated', 'unavailable'],
      default: 'available'
    },
    reservedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reservedUntil: Date
  },
  delivery: {
    available: {
      type: Boolean,
      default: false
    },
    methods: [{
      type: String,
      enum: ['pickup', 'delivery', 'meetup']
    }],
    cost: {
      type: Number,
      default: 0
    },
    estimatedTime: String,
    partner: {
      type: String,
      enum: ['jumia', 'yobante', 'manual']
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  reports: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: ['inappropriate', 'spam', 'fraud', 'other']
    },
    description: String,
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed'],
      default: 'pending'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  featuredUntil: Date
}, {
  timestamps: true
});

// Indexes
itemSchema.index({ 'location.coordinates': '2dsphere' });
itemSchema.index({ category: 1, type: 1, 'availability.status': 1 });
itemSchema.index({ seller: 1, createdAt: -1 });
itemSchema.index({ title: 'text', description: 'text', tags: 'text' });
itemSchema.index({ createdAt: -1 });
itemSchema.index({ views: -1 });

// Virtual for main image
itemSchema.virtual('mainImage').get(function() {
  const mainImage = this.images.find(img => img.isMain);
  return mainImage ? mainImage.url : (this.images[0] ? this.images[0].url : null);
});

// Virtual for like count
itemSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Method to increment views
itemSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to add like
itemSchema.methods.addLike = function(userId) {
  const existingLike = this.likes.find(like => like.user.toString() === userId.toString());
  if (!existingLike) {
    this.likes.push({ user: userId });
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove like
itemSchema.methods.removeLike = function(userId) {
  this.likes = this.likes.filter(like => like.user.toString() !== userId.toString());
  return this.save();
};

// Method to check if user liked
itemSchema.methods.isLikedBy = function(userId) {
  return this.likes.some(like => like.user.toString() === userId.toString());
};

// Transform JSON output
itemSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.likes;
    delete ret.reports;
    return ret;
  }
});

module.exports = mongoose.model('Item', itemSchema);