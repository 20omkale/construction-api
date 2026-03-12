const User = require('./User');
const Project = require('./Project');
const DailyReport = require('./DailyReport');

// User → Projects (one-to-many: a user can create many projects)
User.hasMany(Project, { foreignKey: 'created_by', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Project → DailyReports (one-to-many)
Project.hasMany(DailyReport, { foreignKey: 'project_id', as: 'dailyReports' });
DailyReport.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User → DailyReports (one-to-many: a user can submit many DPRs)
User.hasMany(DailyReport, { foreignKey: 'user_id', as: 'dailyReports' });
DailyReport.belongsTo(User, { foreignKey: 'user_id', as: 'reporter' });

module.exports = { User, Project, DailyReport };
