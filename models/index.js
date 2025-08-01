const User = require('./User');
const Workshop = require('./Workshop');
const Booking = require('./Booking');
const Review = require('./Review');
const Admin = require('./Admin');
const OrganizerApplication = require('./OrganizerApplication');
const WorkshopSchedule = require('./WorkshopSchedule');
const SystemSetting = require('./SystemSetting');
const Organization = require('./Organization');
const OrganizationMember = require('./OrganizationMember');
const Notification = require('./Notification');

// Associations
User.hasMany(Workshop, { as: 'workshops', foreignKey: 'organizerId' });
Workshop.belongsTo(User, { as: 'organizer', foreignKey: 'organizerId' });

User.hasMany(Booking, { as: 'bookings', foreignKey: 'userId' });
Booking.belongsTo(User, { as: 'user', foreignKey: 'userId' });

Workshop.hasMany(Booking, { as: 'bookings', foreignKey: 'workshopId' });
Booking.belongsTo(Workshop, { as: 'workshop', foreignKey: 'workshopId' });

User.hasMany(Review, { as: 'reviews', foreignKey: 'participantId' });
Review.belongsTo(User, { as: 'participant', foreignKey: 'participantId' });

Workshop.hasMany(Review, { as: 'reviews', foreignKey: 'workshopId' });
Review.belongsTo(Workshop, { as: 'workshop', foreignKey: 'workshopId' });

User.hasOne(OrganizerApplication, { as: 'organizerApplication', foreignKey: 'userId' });
OrganizerApplication.belongsTo(User, { as: 'user', foreignKey: 'userId' });

Admin.hasMany(OrganizerApplication, { as: 'reviewedApplications', foreignKey: 'reviewedBy' });
OrganizerApplication.belongsTo(Admin, { as: 'reviewer', foreignKey: 'reviewedBy' });

// Workshop Schedule associations
Workshop.hasMany(WorkshopSchedule, { as: 'schedules', foreignKey: 'workshopId' });
WorkshopSchedule.belongsTo(Workshop, { as: 'workshop', foreignKey: 'workshopId' });

// Update Booking to relate to WorkshopSchedule instead of directly to Workshop
WorkshopSchedule.hasMany(Booking, { as: 'bookings', foreignKey: 'scheduleId' });
Booking.belongsTo(WorkshopSchedule, { as: 'schedule', foreignKey: 'scheduleId' });

// Organization associations
Organization.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });
User.hasMany(Organization, { as: 'createdOrganizations', foreignKey: 'createdBy' });

Organization.hasMany(Workshop, { as: 'workshops', foreignKey: 'organizationId' });
Workshop.belongsTo(Organization, { as: 'organization', foreignKey: 'organizationId' });

// Organization Member associations
Organization.hasMany(OrganizationMember, { as: 'members', foreignKey: 'organizationId' });
OrganizationMember.belongsTo(Organization, { as: 'organization', foreignKey: 'organizationId' });

User.hasMany(OrganizationMember, { as: 'organizationMemberships', foreignKey: 'userId' });
OrganizationMember.belongsTo(User, { as: 'user', foreignKey: 'userId' });

OrganizationMember.belongsTo(User, { as: 'inviter', foreignKey: 'invitedBy' });

// Many-to-many relationship between Users and Organizations through OrganizationMember
User.belongsToMany(Organization, {
  through: OrganizationMember,
  as: 'organizations',
  foreignKey: 'userId',
  otherKey: 'organizationId',
});

Organization.belongsToMany(User, {
  through: OrganizationMember,
  as: 'users',
  foreignKey: 'organizationId',
  otherKey: 'userId',
});

// Notification associations
User.hasMany(Notification, { as: 'notifications', foreignKey: 'userId' });
Notification.belongsTo(User, { as: 'user', foreignKey: 'userId' });

module.exports = {
  User,
  Workshop,
  Booking,
  Review,
  Admin,
  OrganizerApplication,
  WorkshopSchedule,
  SystemSetting,
  Organization,
  OrganizationMember,
  Notification,
};