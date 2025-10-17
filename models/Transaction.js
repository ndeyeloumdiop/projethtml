const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: [true, 'L\'objet est requis']
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le vendeur est requis']
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'acheteur est requis']
  },
  type: {
    type: String,
    required: [true, 'Le type de transaction est requis'],
    enum: {
      values: ['sell', 'donate', 'exchange'],
      message: 'Type de transaction invalide'
    }
  },
  status: {
    type: String,
    required: [true, 'Le statut est requis'],
    enum: {
      values: ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled', 'disputed'],
      message: 'Statut invalide'
    },
    default: 'pending'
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
    finalAmount: Number // Prix final après négociation
  },
  exchangeItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item'
  },
  delivery: {
    method: {
      type: String,
      enum: ['pickup', 'delivery', 'meetup'],
      required: [true, 'La méthode de livraison est requise']
    },
    address: {
      type: String,
      required: function() {
        return this.delivery.method === 'delivery';
      }
    },
    pickupLocation: {
      type: String,
      required: function() {
        return this.delivery.method === 'pickup';
      }
    },
    meetupLocation: {
      type: String,
      required: function() {
        return this.delivery.method === 'meetup';
      }
    },
    scheduledDate: Date,
    completedDate: Date,
    partner: {
      type: String,
      enum: ['jumia', 'yobante', 'manual']
    },
    trackingNumber: String,
    cost: {
      type: Number,
      default: 0
    }
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Le message ne peut pas dépasser 500 caractères']
    },
    isSystem: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  ratings: {
    seller: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: {
        type: String,
        maxlength: [200, 'Le commentaire ne peut pas dépasser 200 caractères']
      },
      ratedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      ratedAt: Date
    },
    buyer: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: {
        type: String,
        maxlength: [200, 'Le commentaire ne peut pas dépasser 200 caractères']
      },
      ratedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      ratedAt: Date
    }
  },
  dispute: {
    reason: {
      type: String,
      enum: ['item_not_as_described', 'item_damaged', 'seller_unresponsive', 'buyer_unresponsive', 'delivery_issue', 'other']
    },
    description: String,
    status: {
      type: String,
      enum: ['open', 'in_review', 'resolved', 'dismissed'],
      default: 'open'
    },
    resolution: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date,
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  timeline: [{
    status: {
      type: String,
      required: true
    },
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true
});

// Indexes
transactionSchema.index({ seller: 1, status: 1 });
transactionSchema.index({ buyer: 1, status: 1 });
transactionSchema.index({ item: 1 });
transactionSchema.index({ status: 1, createdAt: -1 });

// Method to add message
transactionSchema.methods.addMessage = function(senderId, message, isSystem = false) {
  this.messages.push({
    sender: senderId,
    message,
    isSystem
  });
  return this.save();
};

// Method to update status
transactionSchema.methods.updateStatus = function(newStatus, description, updatedBy) {
  this.status = newStatus;
  this.timeline.push({
    status: newStatus,
    description,
    updatedBy
  });
  return this.save();
};

// Method to add rating
transactionSchema.methods.addRating = function(raterId, rating, comment, target) {
  if (target === 'seller') {
    this.ratings.seller = {
      rating,
      comment,
      ratedBy: raterId,
      ratedAt: new Date()
    };
  } else if (target === 'buyer') {
    this.ratings.buyer = {
      rating,
      comment,
      ratedBy: raterId,
      ratedAt: new Date()
    };
  }
  return this.save();
};

// Method to open dispute
transactionSchema.methods.openDispute = function(reason, description) {
  this.dispute = {
    reason,
    description,
    status: 'open',
    createdAt: new Date()
  };
  this.status = 'disputed';
  this.timeline.push({
    status: 'disputed',
    description: 'Dispute ouverte',
    updatedBy: this.buyer
  });
  return this.save();
};

module.exports = mongoose.model('Transaction', transactionSchema);