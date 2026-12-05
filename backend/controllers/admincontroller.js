
const User = require('../models/User');
const MenuItem = require('../models/menuitem');
const Order = require('../models/order');
const Reservation = require('../models/Reservation');
const Event = require('../models/event');

// Get the main information needed by the admin dashboard
const getDashboard = async (req, res) => {
    try {
        // Run all counts and recent-record queries together
        const [
            totalUsers,
            totalMenuItems,
            totalOrders,
            totalReservations,
            totalEvents,
            recentOrders,
            recentReservations,
            recentEvents
        ] = await Promise.all([
            User.countDocuments(),
            MenuItem.countDocuments(),
            Order.countDocuments(),
            Reservation.countDocuments(),
            Event.countDocuments(),

            Order.find()
                .populate('user', 'name email')
                .sort({ createdAt: -1 })
                .limit(5),

            Reservation.find()
                .populate('user', 'name email')
                .sort({ createdAt: -1 })
                .limit(5),

            Event.find()
                .populate('user', 'name email')
                .sort({ createdAt: -1 })
                .limit(5)
        ]);

        res.status(200).json({
            counts: {
                totalUsers,
                totalMenuItems,
                totalOrders,
                totalReservations,
                totalEvents
            },
            recentOrders,
            recentReservations,
            recentEvents
        });
    } catch (error) {
        res.status(500).json({
            message: 'Could not load dashboard data',
            error: error.message
        });
    }
};

// Get all users without exposing their password hashes
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: 'Could not load users',
            error: error.message
        });
    }
};

// Allow an admin to change a user's role
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        if (!['customer', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Role must be customer or admin'
            });
        }

        // Prevent an admin from accidentally removing their own access
        if (req.params.id === req.user.id && role !== 'admin') {
            return res.status(400).json({
                message: 'You cannot remove your own admin role'
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            message: 'User role updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Could not update user role',
            error: error.message
        });
    }
};

module.exports = {
    getDashboard,
    getAllUsers,
    updateUserRole
};
