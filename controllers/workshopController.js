const { Workshop, User, Booking, Organization, OrganizationMember, WorkshopSchedule } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');

const createWorkshop = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { organizationId, schedules, ...workshopData } = req.body;

    // 空文字列をnullに変換
    const cleanOrganizationId = organizationId === '' ? null : organizationId;

    // If organizationId is provided, verify user is a member
    if (cleanOrganizationId) {
      const member = await OrganizationMember.findOne({
        where: {
          organizationId: cleanOrganizationId,
          userId: req.user.id,
          status: 'active',
          role: { [Op.in]: ['owner', 'admin'] },
        },
      });

      if (!member) {
        return res.status(403).json({ message: '団体のワークショップを作成する権限がありません' });
      }
    }

    const workshop = await Workshop.create({
      ...workshopData,
      organizerId: req.user.id,
      organizationId: cleanOrganizationId,
    }, { transaction: t });

    // スケジュールが提供されている場合は作成
    if (schedules && schedules.length > 0) {
      for (const schedule of schedules) {
        await WorkshopSchedule.create({
          workshopId: workshop.id,
          startDatetime: schedule.startDatetime,
          endDatetime: schedule.endDatetime,
          capacity: schedule.capacity || workshop.capacity,
          location: schedule.location || workshop.location,
          address: schedule.address || workshop.address,
          onlineUrl: schedule.onlineUrl || workshop.onlineUrl,
          notes: schedule.notes || '',
        }, { transaction: t });
      }
    }

    await t.commit();

    const createdWorkshop = await Workshop.findByPk(workshop.id, {
      include: [
        { model: User, as: 'organizer', attributes: ['id', 'name', 'profileImage'] },
        { model: Organization, as: 'organization', attributes: ['id', 'name', 'logoUrl'] },
        { model: WorkshopSchedule, as: 'schedules', where: { isActive: true }, required: false },
      ],
    });

    res.status(201).json(createdWorkshop);
  } catch (error) {
    await t.rollback();
    console.error('Workshop creation error:', error);
    
    // Sequelize validation error
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => ({
        field: err.path,
        message: err.message,
      }));
      return res.status(400).json({ 
        message: 'Validation error',
        errors: validationErrors 
      });
    }
    
    // Sequelize unique constraint error
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: 'Duplicate entry error',
        error: error.message,
        fields: error.fields
      });
    }
    
    // Sequelize database error
    if (error.name === 'SequelizeDatabaseError') {
      return res.status(400).json({ 
        message: 'Database error',
        error: error.message 
      });
    }
    
    res.status(500).json({ message: error.message });
  }
};

const getWorkshops = async (req, res) => {
  try {
    const {
      keyword,
      category,
      location,
      minPrice,
      maxPrice,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = req.query;

    const where = { status: 'published' };

    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (location) {
      where.location = { [Op.like]: `%${location}%` };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = Number(minPrice);
      if (maxPrice) where.price[Op.lte] = Number(maxPrice);
    }

    // Date filtering
    if (startDate || endDate) {
      where.startDatetime = {};
      if (startDate) where.startDatetime[Op.gte] = new Date(startDate);
      if (endDate) where.startDatetime[Op.lte] = new Date(endDate);
    }

    const offset = (page - 1) * limit;

    const { count, rows: workshops } = await Workshop.findAndCountAll({
      where,
      attributes: [
        'id', 'title', 'description', 'category', 'price', 
        'location', 'address', 'imageUrl', 'startDatetime', 
        'endDatetime', 'capacity', 'currentParticipants', 
        'status', 'organizerId', 'organizationId'
      ],
      include: [
        { 
          model: User, 
          as: 'organizer', 
          attributes: ['id', 'name', 'profileImage'],
          required: true
        },
        { 
          model: Organization, 
          as: 'organization', 
          attributes: ['id', 'name', 'logoUrl'],
          required: false
        },
      ],
      limit: Number(limit),
      offset,
      order: [['startDatetime', 'ASC']],
      distinct: true, // 正確なカウントのため
    });

    res.json({
      workshops,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWorkshopById = async (req, res) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id, {
      include: [
        { model: User, as: 'organizer', attributes: ['name', 'email', 'profileImage', 'bio'] },
        { model: Organization, as: 'organization', attributes: ['id', 'name', 'logoUrl'] },
        { model: WorkshopSchedule, as: 'schedules', where: { isActive: true }, required: false },
      ],
    });

    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    res.json(workshop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id);

    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this workshop' });
    }

    // 空文字列のorganizationIdをnullに変換
    const updateData = { ...req.body };
    if (updateData.organizationId === '') {
      updateData.organizationId = null;
    }
    
    await workshop.update(updateData);

    const updatedWorkshop = await Workshop.findByPk(workshop.id, {
      include: [
        { model: User, as: 'organizer', attributes: ['name', 'profileImage'] },
        { model: Organization, as: 'organization', attributes: ['id', 'name', 'logoUrl'] },
      ],
    });

    res.json(updatedWorkshop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id);

    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this workshop' });
    }

    await workshop.destroy();
    res.json({ message: 'Workshop removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyWorkshops = async (req, res) => {
  try {
    const workshops = await Workshop.findAll({
      where: { organizerId: req.user.id },
      attributes: [
        'id', 'title', 'description', 'category', 'price', 
        'location', 'address', 'imageUrl', 'startDatetime', 
        'endDatetime', 'capacity', 'currentParticipants', 
        'status', 'organizationId', 'createdAt'
      ],
      include: [
        { 
          model: Organization, 
          as: 'organization', 
          attributes: ['id', 'name', 'logoUrl'],
          required: false
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(workshops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createWorkshop,
  getWorkshops,
  getWorkshopById,
  updateWorkshop,
  deleteWorkshop,
  getMyWorkshops,
};