
const Order = require('../models/order');
const MenuItem = require('../models/menuitem');

// Create a new order for the logged-in customer
const createOrder = async (req, res) => {
    try {
        const { items, orderType, deliveryAddress } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Please add at least one item to your order'
            });
        }

        if (!['delivery', 'pickup'].includes(orderType)) {
            return res.status(400).json({
                message: 'Order type must be delivery or pickup'
            });
        }

        if (orderType === 'delivery' &&
            (!deliveryAddress || !deliveryAddress.trim())) {
            return res.status(400).json({
                message: 'Delivery address is required'
            });
        }

        let subtotal = 0;
        const orderItems = [];

        // Check every menu item and use its actual database price
        for (const item of items) {
            if (!item.menuItem || !Number.isInteger(item.quantity) ||
                item.quantity < 1) {
                return res.status(400).json({
                    message: 'Each item needs a valid menu item ID and quantity'
                });
            }

            const menuItem = await MenuItem.findById(item.menuItem);

            if (!menuItem) {
                return res.status(404).json({
                    message: `Menu item ${item.menuItem} was not found`
                });
            }

            if (!menuItem.isAvailable) {
                return res.status(400).json({
                    message: `${menuItem.name} is currently unavailable`
                });
            }

            // Save the name and price at the time of ordering
            orderItems.push({
                menuItem: menuItem._id,
                name: menuItem.name,
                price: menuItem.price,
                quantity: item.quantity
            });

            subtotal += menuItem.price * item.quantity;
        }

        // Savor pricing: 5% tax and $4.99 delivery fee
        subtotal = Number(subtotal.toFixed(2));
        const tax = Number((subtotal * 0.05).toFixed(2));
        const deliveryFee = orderType === 'delivery' ? 4.99 : 0;
        const total = Number((subtotal + tax + deliveryFee).toFixed(2));

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            orderType,
            subtotal,
            tax,
            deliveryFee,
            total,
            deliveryAddress: orderType === 'delivery'
                ? deliveryAddress.trim()
                : ''
        });

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not create order',
            error: error.message
        });
    }
};

// Customers see their own orders; admins can see all orders
const getOrders = async (req, res) => {
    try {
        let orders;

        if (req.user.role === 'admin') {
            orders = await Order.find()
                .populate('user', 'name email')
                .sort({ createdAt: -1 });
        } else {
            orders = await Order.find({ user: req.user.id })
                .sort({ createdAt: -1 });
        }

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({
            message: 'Could not fetch orders',
            error: error.message
        });
    }
};

// Get one order, but only if it belongs to the customer or the user is an admin
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const orderUserId = order.user._id
            ? order.user._id.toString()
            : order.user.toString();

        if (req.user.role !== 'admin' &&
            orderUserId !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot access this order'
            });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(400).json({
            message: 'Invalid order ID',
            error: error.message
        });
    }
};

// Admins can update an order's status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            'pending',
            'preparing',
            'ready',
            'delivered',
            'cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json({
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        res.status(400).json({
            message: 'Could not update order status',
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus
};
