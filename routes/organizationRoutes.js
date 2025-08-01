const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createOrganization,
  getUserOrganizations,
  getOrganization,
  updateOrganization,
  inviteMember,
  acceptInvitation,
  removeMember,
  updateMemberRole,
} = require('../controllers/organizationController');

// All routes require authentication
router.use(protect);

// Organization CRUD
router.post('/', createOrganization);
router.get('/my-organizations', getUserOrganizations);
router.get('/:id', getOrganization);
router.put('/:id', updateOrganization);

// Member management
router.post('/:id/members/invite', inviteMember);
router.post('/:organizationId/accept-invitation', acceptInvitation);
router.delete('/:id/members/:memberId', removeMember);
router.put('/:id/members/:memberId/role', updateMemberRole);

module.exports = router;