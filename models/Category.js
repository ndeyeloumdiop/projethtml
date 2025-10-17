const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la catégorie est requis'],
    unique: true,
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  nameWolof: {
    type: String,
    trim: true
  },
  nameEnglish: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'La description ne peut pas dépasser 200 caractères']
  },
  icon: {
    type: String,
    required: [true, 'L\'icône est requise']
  },
  color: {
    type: String,
    default: '#48bb78',
    match: [/^#[0-9A-F]{6}$/i, 'Couleur invalide']
  },
  subcategories: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    nameWolof: String,
    nameEnglish: String,
    icon: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  itemCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index
categorySchema.index({ name: 1, isActive: 1 });
categorySchema.index({ sortOrder: 1 });

// Method to increment item count
categorySchema.methods.incrementItemCount = function() {
  this.itemCount += 1;
  return this.save();
};

// Method to decrement item count
categorySchema.methods.decrementItemCount = function() {
  this.itemCount = Math.max(0, this.itemCount - 1);
  return this.save();
};

module.exports = mongoose.model('Category', categorySchema);