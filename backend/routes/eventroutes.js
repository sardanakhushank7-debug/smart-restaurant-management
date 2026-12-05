
const express = require('express');
const router = express.Router();

const {
    createEvent,
    getEvents,
    getEventById,
    cancelEvent,
    updateEventStatus
} = require('../controllers/eventcontroller');

const {
    protect,
    adminOnly
} = require('../middleware/authmiddleware');

// All event routes require login
router.use(protect);

// Customer event requests and viewing
router.post('/', createEvent);
router.get('/', getEvents);
router.get('/:id', getEventById);
router.patch('/:id/cancel', cancelEvent);

// Admin event management
router.patch('/:id/status', adminOnly, updateEventStatus);

module.exports = router;
