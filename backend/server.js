const authRoutes = require('./routes/authroutes');
const menuRoutes = require('./routes/menuroutes');
const orderRoutes = require('./routes/orderRoutes');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const reservationRoutes = require('./routes/reservationroutes');
const eventRoutes = require('./routes/eventroutes');
const adminRoutes = require('./routes/adminRoutes');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


app.use('/api/menu', menuRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);


// Reservation and private event routes
app.use('/api/reservations', reservationRoutes);
app.use('/api/events', eventRoutes);


app.use('/api/admin', adminRoutes);

// Test route
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Savor backend is running!'
    });
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');

        app.listen(process.env.PORT || 5000, () => {
            console.log(`Server running on port ${process.env.PORT || 5000}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    });







const { protect, adminOnly } = require('./middleware/authmiddleware');

// Protected test route
app.get('/api/auth/profile', protect, (req, res) => {
    res.json({
        message: 'You are successfully authenticated!',
        user: req.user
    });
});

// Admin-only test route
app.get('/api/auth/admin-test', protect, adminOnly, (req, res) => {
    res.json({
        message: 'Welcome Admin!'
    });
});
