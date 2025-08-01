const { Booking, Workshop, User } = require('../models');
const { sequelize } = require('../config/database');
const { createNotification, notificationTemplates } = require('./notificationController');

const createBooking = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { workshopId } = req.body;

    const workshop = await Workshop.findByPk(workshopId, { transaction: t });
    if (!workshop) {
      await t.rollback();
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.currentParticipants >= workshop.capacity) {
      await t.rollback();
      return res.status(400).json({ message: 'Workshop is full' });
    }

    const [booking, created] = await Booking.findOrCreate({
      where: {
        workshopId: workshopId,
        userId: req.user.id,
      },
      defaults: {
        status: 'confirmed',
        paymentStatus: 'completed',
        paymentMethod: 'cash', // デフォルトは現金払い
        totalAmount: workshop.price,
        participantCount: 1,
        scheduleId: null, // WorkshopScheduleを使用しない場合
      },
      transaction: t,
    });

    if (!created) {
      await t.rollback();
      return res.status(400).json({ message: 'Already booked for this workshop' });
    }

    workshop.currentParticipants += 1;
    await workshop.save({ transaction: t });

    await t.commit();

    // Send notification
    try {
      const { title, message } = notificationTemplates.bookingConfirmed(workshop.title);
      await createNotification(req.user.id, 'booking_confirmed', title, message, {
        workshopId: workshop.id,
        bookingId: booking.id
      });
    } catch (notificationError) {
      console.error('Failed to send notification:', notificationError);
    }

    const bookingWithDetails = await Booking.findByPk(booking.id, {
      include: [{ 
        model: Workshop, 
        as: 'workshop', 
        attributes: ['title', 'startDatetime', 'location', 'price'] 
      }],
    });

    res.status(201).json(bookingWithDetails);
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: [{
        model: Workshop,
        as: 'workshop',
        attributes: ['id', 'title', 'startDatetime', 'endDatetime', 'location', 'price', 'imageUrl'],
      }],
      order: [['bookingDate', 'DESC']],
    });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelBooking = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [{ model: Workshop, as: 'workshop' }],
      transaction: t,
    });

    if (!booking) {
      await t.rollback();
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== req.user.id) {
      await t.rollback();
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save({ transaction: t });

    const workshop = booking.workshop;
    workshop.currentParticipants -= 1;
    await workshop.save({ transaction: t });

    await t.commit();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};

const getWorkshopBookings = async (req, res) => {
  try {
    const workshop = await Workshop.findByPk(req.params.workshopId);
    
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view these bookings' });
    }

    const bookings = await Booking.findAll({
      where: { workshopId: req.params.workshopId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email'],
      }],
      order: [['bookingDate', 'DESC']],
    });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getWorkshopBookings,
};