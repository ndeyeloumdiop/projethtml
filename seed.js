const mongoose = require('mongoose');
const Category = require('./models/Category');
require('dotenv').config();

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secondevie');
    console.log('✅ Connexion à MongoDB réussie');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('🗑️  Catégories existantes supprimées');

    // Create categories
    const categories = [
      {
        name: 'Vêtements',
        nameWolof: 'Yéen',
        nameEnglish: 'Clothing',
        description: 'Mode et accessoires pour hommes, femmes et enfants',
        icon: 'fas fa-tshirt',
        color: '#e91e63',
        subcategories: [
          { name: 'Homme', nameWolof: 'Góor', nameEnglish: 'Men', icon: 'fas fa-male' },
          { name: 'Femme', nameWolof: 'Jigéen', nameEnglish: 'Women', icon: 'fas fa-female' },
          { name: 'Enfant', nameWolof: 'Xale', nameEnglish: 'Children', icon: 'fas fa-child' },
          { name: 'Accessoires', nameWolof: 'Yëfi', nameEnglish: 'Accessories', icon: 'fas fa-gem' }
        ],
        sortOrder: 1
      },
      {
        name: 'Électronique',
        nameWolof: 'Elektronik',
        nameEnglish: 'Electronics',
        description: 'Téléphones, ordinateurs, appareils électroniques',
        icon: 'fas fa-laptop',
        color: '#2196f3',
        subcategories: [
          { name: 'Téléphones', nameWolof: 'Téléfon', nameEnglish: 'Phones', icon: 'fas fa-mobile-alt' },
          { name: 'Ordinateurs', nameWolof: 'Ordinateur', nameEnglish: 'Computers', icon: 'fas fa-laptop' },
          { name: 'Tablettes', nameWolof: 'Tablette', nameEnglish: 'Tablets', icon: 'fas fa-tablet-alt' },
          { name: 'Audio', nameWolof: 'Audio', nameEnglish: 'Audio', icon: 'fas fa-headphones' }
        ],
        sortOrder: 2
      },
      {
        name: 'Meubles',
        nameWolof: 'Yëfi kër',
        nameEnglish: 'Furniture',
        description: 'Mobilier et décoration pour la maison',
        icon: 'fas fa-home',
        color: '#4caf50',
        subcategories: [
          { name: 'Salon', nameWolof: 'Salon', nameEnglish: 'Living Room', icon: 'fas fa-couch' },
          { name: 'Chambre', nameWolof: 'Kër', nameEnglish: 'Bedroom', icon: 'fas fa-bed' },
          { name: 'Cuisine', nameWolof: 'Kër', nameEnglish: 'Kitchen', icon: 'fas fa-utensils' },
          { name: 'Bureau', nameWolof: 'Bureau', nameEnglish: 'Office', icon: 'fas fa-desktop' }
        ],
        sortOrder: 3
      },
      {
        name: 'Électroménager',
        nameWolof: 'Yëfi kër',
        nameEnglish: 'Appliances',
        description: 'Appareils ménagers et électroménager',
        icon: 'fas fa-utensils',
        color: '#ff9800',
        subcategories: [
          { name: 'Cuisine', nameWolof: 'Kër', nameEnglish: 'Kitchen', icon: 'fas fa-utensils' },
          { name: 'Nettoyage', nameWolof: 'Séen', nameEnglish: 'Cleaning', icon: 'fas fa-broom' },
          { name: 'Climatisation', nameWolof: 'Climatisation', nameEnglish: 'Air Conditioning', icon: 'fas fa-snowflake' },
          { name: 'Réfrigération', nameWolof: 'Réfrigération', nameEnglish: 'Refrigeration', icon: 'fas fa-ice-cream' }
        ],
        sortOrder: 4
      },
      {
        name: 'Bagages',
        nameWolof: 'Sak',
        nameEnglish: 'Luggage',
        description: 'Valises, sacs et accessoires de voyage',
        icon: 'fas fa-suitcase',
        color: '#9c27b0',
        subcategories: [
          { name: 'Valises', nameWolof: 'Valis', nameEnglish: 'Suitcases', icon: 'fas fa-suitcase' },
          { name: 'Sacs à dos', nameWolof: 'Sak', nameEnglish: 'Backpacks', icon: 'fas fa-hiking' },
          { name: 'Sacs à main', nameWolof: 'Sak', nameEnglish: 'Handbags', icon: 'fas fa-hand-holding' },
          { name: 'Accessoires', nameWolof: 'Yëfi', nameEnglish: 'Accessories', icon: 'fas fa-tag' }
        ],
        sortOrder: 5
      },
      {
        name: 'Dons',
        nameWolof: 'Joxal',
        nameEnglish: 'Donations',
        description: 'Objets gratuits et dons caritatifs',
        icon: 'fas fa-gift',
        color: '#f44336',
        subcategories: [
          { name: 'Vêtements', nameWolof: 'Yéen', nameEnglish: 'Clothing', icon: 'fas fa-tshirt' },
          { name: 'Livres', nameWolof: 'Téere', nameEnglish: 'Books', icon: 'fas fa-book' },
          { name: 'Jouets', nameWolof: 'Jëf', nameEnglish: 'Toys', icon: 'fas fa-puzzle-piece' },
          { name: 'Divers', nameWolof: 'Yeneen', nameEnglish: 'Miscellaneous', icon: 'fas fa-gift' }
        ],
        sortOrder: 6
      }
    ];

    await Category.insertMany(categories);
    console.log('✅ Catégories créées avec succès');

    // Display created categories
    const createdCategories = await Category.find({});
    console.log(`📊 ${createdCategories.length} catégories créées:`);
    createdCategories.forEach(cat => {
      console.log(`  - ${cat.name} (${cat.nameWolof}) - ${cat.subcategories.length} sous-catégories`);
    });

  } catch (error) {
    console.error('❌ Erreur lors de la création des catégories:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connexion MongoDB fermée');
  }
};

// Run the seed function
if (require.main === module) {
  seedCategories();
}

module.exports = seedCategories;