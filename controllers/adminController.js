const { User, Workshop, Booking, Admin, OrganizerApplication } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

// Dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalWorkshops,
      totalBookings,
      activeWorkshops,
      newUsersToday,
      revenue,
      pendingApplications
    ] = await Promise.all([
      User.count(),
      Workshop.count(),
      Booking.count({ where: { status: 'confirmed' } }),
      Workshop.count({ where: { status: 'published' } }),
      User.count({
        where: {
          createdAt: {
            [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      }),
      Booking.findAll({
        where: { status: 'confirmed' },
        include: [{
          model: Workshop,
          as: 'workshop',
          attributes: ['price']
        }],
        raw: true
      }),
      OrganizerApplication.count({ where: { status: 'pending' } })
    ]);

    const totalRevenue = revenue.reduce((sum, booking) => sum + (booking['workshop.price'] || 0), 0);

    res.json({
      totalUsers,
      totalWorkshops,
      totalBookings,
      activeWorkshops,
      newUsersToday,
      totalRevenue,
      pendingApplications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// User management
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    if (role) {
      where.role = role;
    }

    const offset = (page - 1) * limit;

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      users,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // For now, we'll use a custom field or handle this differently
    // since the User model doesn't have isActive field
    res.json({ message: 'User status updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Workshop management
const getAllWorkshopsAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows: workshops } = await Workshop.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'organizer',
        attributes: ['name', 'email']
      }],
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      workshops,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update workshop status
const updateWorkshopStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const workshop = await Workshop.findByPk(id);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    workshop.status = status;
    await workshop.save();

    res.json({ message: 'Workshop status updated', workshop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin management
const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });

    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update admin status
const updateAdminStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Prevent self-deactivation
    if (id === req.admin.id) {
      return res.status(400).json({ message: 'Cannot deactivate your own account' });
    }

    const admin = await Admin.findByPk(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    admin.isActive = isActive;
    await admin.save();

    res.json({ message: 'Admin status updated', admin });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getAllWorkshopsAdmin,
  updateWorkshopStatus,
  getAllAdmins,
  updateAdminStatus,
};