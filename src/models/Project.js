const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define(
  'Project',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Project name cannot be empty' },
        len: { args: [2, 150], msg: 'Name must be between 2 and 150 characters' },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    budget: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      validate: {
        min: { args: [0], msg: 'Budget cannot be negative' },
      },
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: { msg: 'start_date must be a valid date' },
      },
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: { msg: 'end_date must be a valid date' },
        isAfterStartDate(value) {
          if (value && this.start_date && value < this.start_date) {
            throw new Error('end_date must be after start_date');
          }
        },
      },
    },
    status: {
      type: DataTypes.ENUM('planned', 'active', 'completed'),
      allowNull: false,
      defaultValue: 'planned',
      validate: {
        isIn: {
          args: [['planned', 'active', 'completed']],
          msg: 'Status must be planned, active, or completed',
        },
      },
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'projects',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Project;
