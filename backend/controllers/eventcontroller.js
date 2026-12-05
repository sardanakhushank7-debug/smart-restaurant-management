
const Event = require('../models/event');

// Validate event date
const getEventDate = (dateValue) => {
    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventDay = new Date(date);
    eventDay.setHours(0, 0, 0, 0);

    if (eventDay < today) {
        return null;
    }

    return eventDay;
};

// Submit a private event request
const createEvent = async (req, res) => {
    try {
        const {
            eventType,
            date,
            time,
            guests,
            requirements
        } = req.body;

        if (!eventType || !date || !time || guests === undefined) {
            return res.status(400).json({
                message: 'Event type, date, time and guests are required'
            });
        }

        const eventDate = getEventDate(date);

        if (!eventDate) {
            return res.status(400).json({
                message: 'Please select a valid future event date'
            });
        }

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

        // Check for another active event at the same date and time
        const nextDay = new Date(eventDate);
        nextDay.setDate(nextDay.getDate() + 1);

        const existingEvent = await Event.findOne({
            date: {
                $gte: eventDate,
                $lt: nextDay
            },
            time,
            status: { $ne: 'cancelled' }
        });

        if (existingEvent) {
            return res.status(409).json({
                message: 'An event is already booked for this time. Please choose another time.'
            });
        }

        const newEvent = await Event.create({
            user: req.user.id,
            eventType: eventType.trim(),
            date: eventDate,
            time,
            guests,
            requirements: requirements || ''
        });

        res.status(201).json({
            message: 'Event request submitted successfully',
            event: newEvent
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not submit event request',
            error: error.message
        });
    }
};

// Customers see their own events; admins see all event requests
const getEvents = async (req, res) => {
    try {
        let events;

        if (req.user.role === 'admin') {
            events = await Event.find()
                .populate('user', 'name email')
                .sort({ date: 1, time: 1 });
        } else {
            events = await Event.find({
                user: req.user.id
            }).sort({ date: 1, time: 1 });
        }

        res.status(200).json(events);

    } catch (error) {
        res.status(500).json({
            message: 'Could not fetch events',
            error: error.message
        });
    }
};

// Get one event request
const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('user', 'name email');

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        const ownerId = event.user._id
            ? event.user._id.toString()
            : event.user.toString();

        if (req.user.role !== 'admin' && ownerId !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot access this event'
            });
        }

        res.status(200).json(event);

    } catch (error) {
        res.status(400).json({
            message: 'Invalid event ID',
            error: error.message
        });
    }
};

// Customers can cancel their own event request
const cancelEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (req.user.role !== 'admin' &&
            event.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot cancel this event'
            });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'Event is already cancelled'
            });
        }

        event.status = 'cancelled';
        await event.save();

        res.status(200).json({
            message: 'Event cancelled successfully',
            event
        });

    } catch (error) {
        res.status(400).json({
            message: 'Could not cancel event',
            error: error.message
        });
    }
};

// Admins can approve or cancel event requests
const updateEventStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'cancelled'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be approved or cancelled'
            });
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        res.status(200).json({
            message: 'Event status updated successfully',
            event
        });

    } catch (error) {
        res.status(400).json({
            message: 'Could not update event status',
            error: error.message
        });
    }
};

module.exports = {
    createEvent,
    getEvents,
    getEventById,
    cancelEvent,
    updateEventStatus
};
