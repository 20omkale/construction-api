const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DailyReport = sequelize.define(
  'DailyReport',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: { msg: 'date must be a valid date' },
      },
    },
    work_description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'work_description cannot be empty' },
        len: { args: [10, 5000], msg: 'work_description must be between 10 and 5000 characters' },
      },
    },
    weather: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    worker_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'worker_count cannot be negative' },
        isInt: { msg: 'worker_count must be an integer' },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'daily_reports',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = DailyReport;
