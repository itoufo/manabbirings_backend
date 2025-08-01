const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createWorkshop,
  getWorkshops,
  getWorkshopById,
  updateWorkshop,
  deleteWorkshop,
  getMyWorkshops,
} = require('../controllers/workshopController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getWorkshops);
router.get('/my-workshops', protect, authorize('organizer'), getMyWorkshops);
router.get('/:id', getWorkshopById);

router.post(
  '/',
  protect,
  authorize('organizer'),
  [
    body('title').trim().notEmpty().isLength({ max: 200 }),
    body('description').trim().notEmpty(),
    body('category').isIn(['cooking', 'crafts', 'art', 'expression', 'kids', 'business', 'other']),
    body('price').isNumeric().isInt({ min: 0 }),
    body('capacity').optional({ nullable: true }).isNumeric().isInt({ min: 1 }),
    body('location').optional({ nullable: true }).trim(),
    body('address').optional({ nullable: true }).trim(),
    body('startDatetime').optional({ nullable: true }).isISO8601(),
    body('endDatetime').optional({ nullable: true }).isISO8601(),
  ],
  createWorkshop
);

router.put('/:id', protect, authorize('organizer'), updateWorkshop);
router.delete('/:id', protect, authorize('organizer'), deleteWorkshop);

module.exports = router;