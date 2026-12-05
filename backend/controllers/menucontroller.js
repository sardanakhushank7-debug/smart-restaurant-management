
const MenuItem = require('../models/menuitem');

// Get all menu items
const getMenuItems = async (req, res) => {
    try {
        const items = await MenuItem.find();

        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({
            message: 'Could not fetch menu items',
            error: error.message
        });
    }
};

// Get one menu item by ID
const getMenuItemById = async (req, res) => {
    try {
        const item = await MenuItem.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: 'Menu item not found'
            });
        }

        res.status(200).json(item);
    } catch (error) {
        res.status(400).json({
            message: 'Invalid menu item ID',
            error: error.message
        });
    }
};

// Add a new menu item
const createMenuItem = async (req, res) => {
    try {
        const {
            name,
            category,
            description,
            ingredients,
            price,
            isVegetarian,
            isVegan,
            image
        } = req.body;

        if (!name || !category || !description || price === undefined) {
            return res.status(400).json({
                message: 'Name, category, description and price are required'
            });
        }

        if (Number(price) < 0 || !Number.isFinite(Number(price))) {
            return res.status(400).json({
                message: 'Price must be a valid number greater than or equal to zero'
            });
        }

        const newItem = await MenuItem.create({
            name,
            category,
            description,
            ingredients,
            price: Number(price),
            isVegetarian,
            isVegan,
            image
        });

        res.status(201).json({
            message: 'Menu item created successfully',
            item: newItem
        });
    } catch (error) {
        res.status(400).json({
            message: 'Could not create menu item',
            error: error.message
        });
    }
};

// Update a menu item
const updateMenuItem = async (req, res) => {
    try {
        const updatedItem = await MenuItem.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: 'Menu item not found'
            });
        }

        res.status(200).json({
            message: 'Menu item updated successfully',
            item: updatedItem
        });
    } catch (error) {
        res.status(400).json({
            message: 'Could not update menu item',
            error: error.message
        });
    }
};

// Delete a menu item
const deleteMenuItem = async (req, res) => {
    try {
        const deletedItem = await MenuItem.findByIdAndDelete(req.params.id);

        if (!deletedItem) {
            return res.status(404).json({
                message: 'Menu item not found'
            });
        }

        res.status(200).json({
            message: 'Menu item deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            message: 'Could not delete menu item',
            error: error.message
        });
    }
};

module.exports = {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
};
