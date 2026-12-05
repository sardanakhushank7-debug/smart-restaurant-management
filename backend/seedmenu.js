
const mongoose = require('mongoose');
const path = require('path');

// Load the backend environment variables
require('dotenv').config({ path: path.join(__dirname, '.env') });

const MenuItem = require('./models/menuitem');

// Original Savor menu items
const menuItems = [
    {
        name: 'Creamy Chicken Alfredo',
        category: 'Main Course',
        price: 18.99,
        description: 'Creamy parmesan sauce, grilled chicken and fresh herbs.',
        image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=85',
        isVegetarian: false
    },
    {
        name: 'Margherita Pizza',
        category: 'Main Course',
        price: 16.99,
        description: 'Fresh mozzarella, basil and our classic tomato sauce.',
        image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    },
    {
        name: 'Garden Fresh Salad',
        category: 'Starters',
        price: 9.99,
        description: 'Crisp greens, cherry tomatoes and house-made dressing.',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    },
    {
        name: 'Chocolate Lava Cake',
        category: 'Desserts',
        price: 8.49,
        description: 'Warm chocolate cake with a rich, gooey centre.',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    },
    {
        name: 'Crispy Chicken Burger',
        category: 'Main Course',
        price: 15.49,
        description: 'Golden crispy chicken, lettuce and creamy house sauce.',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85',
        isVegetarian: false
    },
    {
        name: 'Classic Bruschetta',
        category: 'Starters',
        price: 8.99,
        description: 'Toasted bread topped with tomatoes, basil and olive oil.',
        image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    },
    {
        name: 'Berry Cheesecake',
        category: 'Desserts',
        price: 7.99,
        description: 'Smooth cheesecake finished with fresh berry sauce.',
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    },
    {
        name: 'Fresh Lemonade',
        category: 'Drinks',
        price: 4.49,
        description: 'Freshly squeezed lemons, mint and a touch of sweetness.',
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=800&q=85',
        isVegetarian: true
    }
];

async function seedMenu() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing menu items to avoid duplicate dishes
        await MenuItem.deleteMany({});

        await MenuItem.insertMany(menuItems);

        console.log('Successfully added 8 Savor menu items');
    } catch (error) {
        console.error('Menu seeding failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedMenu();
