const { WorkshopSchedule, Workshop, Booking } = require('../models');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');

const addSchedule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { workshopId, startDatetime, endDatetime, capacity, notes } = req.body;

    // Check if workshop exists and belongs to the organizer
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to add schedules to this workshop' });
    }

    // Check for overlapping schedules
    const overlapping = await WorkshopSchedule.findOne({
      where: {
        workshopId,
        [Op.or]: [
          {
            startDatetime: {
              [Op.between]: [startDatetime, endDatetime],
            },
          },
          {
            endDatetime: {
              [Op.between]: [startDatetime, endDatetime],
            },
          },
        ],
      },
    });

    if (overlapping) {
      return res.status(400).json({ message: 'Schedule overlaps with existing schedule' });
    }

    const schedule = await WorkshopSchedule.create({
      workshopId,
      startDatetime,
      endDatetime,
      capacity,
      notes,
    });

    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSchedulesByWorkshop = async (req, res) => {
  try {
    const { workshopId } = req.params;

    const schedules = await WorkshopSchedule.findAll({
      where: { workshopId },
      order: [['startDatetime', 'ASC']],
      include: [
        {
          model: Booking,
          as: 'bookings',
          attributes: ['id', 'participantId', 'status'],
        },
      ],
    });

    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getScheduleById = async (req, res) => {
  try {
    const schedule = await WorkshopSchedule.findByPk(req.params.id, {
      include: [
        {
          model: Workshop,
          as: 'workshop',
          attributes: ['id', 'title', 'organizerId'],
        },
        {
          model: Booking,
          as: 'bookings',
          attributes: ['id', 'participantId', 'status'],
        },
      ],
    });

    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSchedule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const schedule = await WorkshopSchedule.findByPk(req.params.id, {
      include: [
        {
          model: Workshop,
          as: 'workshop',
          attributes: ['organizerId'],
        },
      ],
    });

    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    if (schedule.workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this schedule' });
    }

    // Check if reducing capacity below current bookings
    if (req.body.capacity && req.body.capacity < schedule.bookedCount) {
      return res.status(400).json({ 
        message: `Cannot reduce capacity below current bookings (${schedule.bookedCount})` 
      });
    }

    await schedule.update(req.body);
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSchedule = async (req, res) => {
  try {
    const schedule = await WorkshopSchedule.findByPk(req.params.id, {
      include: [
        {
          model: Workshop,
          as: 'workshop',
          attributes: ['organizerId'],
        },
      ],
    });

    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    if (schedule.workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this schedule' });
    }

    if (schedule.bookedCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete schedule with existing bookings' 
      });
    }

    await schedule.destroy();
    res.json({ message: 'Schedule removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addSchedule,
  getSchedulesByWorkshop,
  updateSchedule,
  deleteSchedule,
  getScheduleById,
};