
const Reservation = require('../models/Reservation');

// Check that the booking date is valid and in the future
const getBookingDate = (dateValue) => {
    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const bookingDay = new Date(date);
    bookingDay.setHours(0, 0, 0, 0);

    if (bookingDay < today) {
        return null;
    }

    return bookingDay;
};

// Create a reservation for the logged-in customer
const createReservation = async (req, res) => {
    try {
        const {
            date,
            time,
            guests,
            reservationType,
            specialRequests
        } = req.body;

        if (!date || !time || guests === undefined) {
            return res.status(400).json({
                message: 'Date, time and number of guests are required'
            });
        }

        const bookingDate = getBookingDate(date);

        if (!bookingDate) {
            return res.status(400).json({
                message: 'Please select a valid future date'
            });
        }

        // Expect time in 24-hour HH:mm format
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
            return res.status(400).json({
                message: 'Please provide a valid time in HH:mm format'
            });
        }

        if (!Number.isInteger(guests) || guests < 1) {
            return res.status(400).json({
                message: 'Number of guests must be at least 1'
            });
        }

        if (reservationType &&
            !['regular', 'private'].includes(reservationType)) {
            return res.status(400).json({
                message: 'Invalid reservation type'
            });
        }

        // Check whether another active reservation uses this date and time
        const nextDay = new Date(bookingDate);
        nextDay.setDate(nextDay.getDate() + 1);

        const existingReservation = await Reservation.findOne({
            date: {
                $gte: bookingDate,
                $lt: nextDay
            },
            time,
            status: { $ne: 'cancelled' }
        });

        if (existingReservation) {
            return res.status(409).json({
                message: 'This time slot is already booked. Please choose another time.'
            });
        }

        const reservation = await Reservation.create({
            user: req.user.id,
            date: bookingDate,
            time,
            guests,
            reservationType: reservationType || 'regular',
            specialRequests: specialRequests || ''
        });

        res.status(201).json({
            message: 'Reservation request submitted successfully',
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not create reservation',
            error: error.message
        });
    }
};

// Customers see their reservations; admins see all reservations
const getReservations = async (req, res) => {
    try {
        let reservations;

        if (req.user.role === 'admin') {
            reservations = await Reservation.find()
                .populate('user', 'name email')
                .sort({ date: 1, time: 1 });
        } else {
            reservations = await Reservation.find({
                user: req.user.id
            }).sort({ date: 1, time: 1 });
        }

        res.status(200).json(reservations);

    } catch (error) {
        res.status(500).json({
            message: 'Could not fetch reservations',
            error: error.message
        });
    }
};

// Get one reservation, if it belongs to the customer or the user is an admin
const getReservationById = async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id)
            .populate('user', 'name email');

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found'
            });
        }

        const ownerId = reservation.user._id
            ? reservation.user._id.toString()
            : reservation.user.toString();

        if (req.user.role !== 'admin' && ownerId !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot access this reservation'
            });
        }

        res.status(200).json(reservation);

    } catch (error) {
        res.status(400).json({
            message: 'Invalid reservation ID',
            error: error.message
        });
    }
};

// Customers can cancel their own reservation
const cancelReservation = async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found'
            });
        }

        if (req.user.role !== 'admin' &&
            reservation.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot cancel this reservation'
            });
        }

        if (reservation.status === 'cancelled') {
            return res.status(400).json({
                message: 'Reservation is already cancelled'
            });
        }

        reservation.status = 'cancelled';
        await reservation.save();

        res.status(200).json({
            message: 'Reservation cancelled successfully',
            reservation
        });

    } catch (error) {
        res.status(400).json({
            message: 'Could not cancel reservation',
            error: error.message
        });
    }
};

// Admins can approve or cancel a reservation
const updateReservationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'cancelled'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be approved or cancelled'
            });
        }

        const reservation = await Reservation.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found'
            });
        }

        res.status(200).json({
            message: 'Reservation status updated successfully',
            reservation
        });

    } catch (error) {
        res.status(400).json({
            message: 'Could not update reservation',
            error: error.message
        });
    }
};

module.exports = {
    createReservation,
    getReservations,
    getReservationById,
    cancelReservation,
    updateReservationStatus
};
