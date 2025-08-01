const { Organization, OrganizationMember, User, Workshop } = require('../models');
const { Op } = require('sequelize');

// Create a new organization
const createOrganization = async (req, res) => {
  try {
    const { name, description, email, phone, website, logoUrl } = req.body;
    const userId = req.user.id;

    // Check if user is an organizer
    if (req.user.role !== 'organizer') {
      return res.status(403).json({ message: '主催者のみが団体を作成できます' });
    }

    // Create organization
    const organization = await Organization.create({
      name,
      description,
      email,
      phone,
      website,
      logoUrl,
      createdBy: userId,
    });

    // Add creator as owner
    await OrganizationMember.create({
      organizationId: organization.id,
      userId,
      role: 'owner',
      status: 'active',
      joinedAt: new Date(),
    });

    // Fetch with associations
    const organizationWithDetails = await Organization.findByPk(organization.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrganizationMember,
          as: 'members',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email'],
          }],
        },
      ],
    });

    res.status(201).json(organizationWithDetails);
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({ message: '団体の作成に失敗しました' });
  }
};

// Get user's organizations
const getUserOrganizations = async (req, res) => {
  try {
    const userId = req.user.id;

    const organizations = await Organization.findAll({
      include: [
        {
          model: OrganizationMember,
          as: 'members',
          where: { userId, status: 'active' },
          required: true,
        },
      ],
    });

    res.json(organizations);
  } catch (error) {
    console.error('Get user organizations error:', error);
    res.status(500).json({ message: '団体の取得に失敗しました' });
  }
};

// Get organization details
const getOrganization = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const organization = await Organization.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrganizationMember,
          as: 'members',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'profileImage'],
          }],
        },
        {
          model: Workshop,
          as: 'workshops',
          attributes: ['id', 'title', 'price', 'startDatetime'],
        },
      ],
    });

    if (!organization) {
      return res.status(404).json({ message: '団体が見つかりません' });
    }

    // Check if user is a member
    const isMember = organization.members.some(
      member => member.userId === userId && member.status === 'active'
    );

    res.json({
      ...organization.toJSON(),
      isMember,
    });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({ message: '団体の取得に失敗しました' });
  }
};

// Update organization
const updateOrganization = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { name, description, email, phone, website, logoUrl } = req.body;

    // Check if user has permission (owner or admin)
    const member = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId,
        status: 'active',
        role: { [Op.in]: ['owner', 'admin'] },
      },
    });

    if (!member) {
      return res.status(403).json({ message: '権限がありません' });
    }

    const organization = await Organization.findByPk(id);
    if (!organization) {
      return res.status(404).json({ message: '団体が見つかりません' });
    }

    await organization.update({
      name,
      description,
      email,
      phone,
      website,
      logoUrl,
    });

    res.json(organization);
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ message: '団体の更新に失敗しました' });
  }
};

// Invite member
const inviteMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role = 'member' } = req.body;
    const inviterId = req.user.id;

    // Check if inviter has permission
    const inviterMember = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: inviterId,
        status: 'active',
        role: { [Op.in]: ['owner', 'admin'] },
      },
    });

    if (!inviterMember) {
      return res.status(403).json({ message: '招待する権限がありません' });
    }

    // Find user by email
    const invitedUser = await User.findOne({ where: { email } });
    if (!invitedUser) {
      return res.status(404).json({ message: 'ユーザーが見つかりません' });
    }

    // Check if already a member
    const existingMember = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: invitedUser.id,
      },
    });

    if (existingMember) {
      if (existingMember.status === 'active') {
        return res.status(400).json({ message: '既にメンバーです' });
      }
      // Reactivate if inactive
      await existingMember.update({
        status: 'pending',
        invitedBy: inviterId,
        invitedAt: new Date(),
        role,
      });
    } else {
      // Create new member
      await OrganizationMember.create({
        organizationId: id,
        userId: invitedUser.id,
        role,
        invitedBy: inviterId,
        invitedAt: new Date(),
        status: 'pending',
      });
    }

    // TODO: Send invitation email

    res.json({ message: '招待を送信しました' });
  } catch (error) {
    console.error('Invite member error:', error);
    res.status(500).json({ message: 'メンバーの招待に失敗しました' });
  }
};

// Accept invitation
const acceptInvitation = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user.id;

    const member = await OrganizationMember.findOne({
      where: {
        organizationId,
        userId,
        status: 'pending',
      },
    });

    if (!member) {
      return res.status(404).json({ message: '招待が見つかりません' });
    }

    await member.update({
      status: 'active',
      joinedAt: new Date(),
    });

    res.json({ message: '招待を承認しました' });
  } catch (error) {
    console.error('Accept invitation error:', error);
    res.status(500).json({ message: '招待の承認に失敗しました' });
  }
};

// Remove member
const removeMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const requesterId = req.user.id;

    // Check if requester has permission
    const requesterMember = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: requesterId,
        status: 'active',
        role: { [Op.in]: ['owner', 'admin'] },
      },
    });

    if (!requesterMember) {
      return res.status(403).json({ message: '権限がありません' });
    }

    // Cannot remove owner
    const memberToRemove = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: memberId,
      },
    });

    if (!memberToRemove) {
      return res.status(404).json({ message: 'メンバーが見つかりません' });
    }

    if (memberToRemove.role === 'owner') {
      return res.status(400).json({ message: 'オーナーは削除できません' });
    }

    await memberToRemove.update({ status: 'inactive' });

    res.json({ message: 'メンバーを削除しました' });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'メンバーの削除に失敗しました' });
  }
};

// Update member role
const updateMemberRole = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    // Only owner can update roles
    const requesterMember = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: requesterId,
        status: 'active',
        role: 'owner',
      },
    });

    if (!requesterMember) {
      return res.status(403).json({ message: 'オーナーのみが権限を変更できます' });
    }

    const memberToUpdate = await OrganizationMember.findOne({
      where: {
        organizationId: id,
        userId: memberId,
        status: 'active',
      },
    });

    if (!memberToUpdate) {
      return res.status(404).json({ message: 'メンバーが見つかりません' });
    }

    // Cannot change owner role
    if (memberToUpdate.role === 'owner') {
      return res.status(400).json({ message: 'オーナーの権限は変更できません' });
    }

    await memberToUpdate.update({ role });

    res.json({ message: '権限を更新しました' });
  } catch (error) {
    console.error('Update member role error:', error);
    res.status(500).json({ message: '権限の更新に失敗しました' });
  }
};

module.exports = {
  createOrganization,
  getUserOrganizations,
  getOrganization,
  updateOrganization,
  inviteMember,
  acceptInvitation,
  removeMember,
  updateMemberRole,
};