
const express = require('express');
const router = express.Router();

const {
    getDashboard,
    getAllUsers,
    updateUserRole
} = require('../controllers/admincontroller');

const { protect, adminOnly } = require('../middleware/authmiddleware');

// All routes in this file require admin access
router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
