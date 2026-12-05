
const express = require('express');
const router = express.Router();

const {
    createReservation,
    getReservations,
    getReservationById,
    cancelReservation,
    updateReservationStatus
} = require('../controllers/reservationcontroller');

const {
    protect,
    adminOnly
} = require('../middleware/authmiddleware');

// All reservation routes require login
router.use(protect);

// Customers can create and view their reservations
router.post('/', createReservation);
router.get('/', getReservations);
router.get('/:id', getReservationById);
router.patch('/:id/cancel', cancelReservation);

// Only admins can approve or cancel reservations
router.patch('/:id/status', adminOnly, updateReservationStatus);

module.exports = router;
