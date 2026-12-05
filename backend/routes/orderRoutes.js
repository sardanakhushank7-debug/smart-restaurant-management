
const express = require('express');
const router = express.Router();

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus
} = require('../controllers/orderController');

const {
    protect,
    adminOnly
} = require('../middleware/authmiddleware');

// All order routes require login
router.use(protect);

// Customers can create orders and view their own orders
router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:id', getOrderById);

// Only admins can update order status
router.put('/:id/status', adminOnly, updateOrderStatus);

module.exports = router;
