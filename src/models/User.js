const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name cannot be empty' },
        len: { args: [2, 100], msg: 'Name must be between 2 and 100 characters' },
      },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: { msg: 'Email already registered' },
      validate: {
        isEmail: { msg: 'Must be a valid email address' },
        notEmpty: { msg: 'Email cannot be empty' },
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        is: {
          args: /^[+]?[\d\s\-().]{7,20}$/,
          msg: 'Invalid phone number format',
        },
      },
    },
    role: {
      type: DataTypes.ENUM('admin', 'manager', 'worker'),
      allowNull: false,
      defaultValue: 'worker',
      validate: {
        isIn: {
          args: [['admin', 'manager', 'worker']],
          msg: 'Role must be admin, manager, or worker',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// Hash password before saving
User.beforeCreate(async (user) => {
  if (user.password_hash) {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    user.password_hash = await bcrypt.hash(user.password_hash, saltRounds);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('password_hash')) {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    user.password_hash = await bcrypt.hash(user.password_hash, saltRounds);
  }
});

// Instance method to verify password
User.prototype.verifyPassword = async function (password) {
  return bcrypt.compare(password, this.password_hash);
};

// Instance method to get safe user object (no password)
User.prototype.toSafeObject = function () {
  const { password_hash, ...safeUser } = this.toJSON();
  return safeUser;
};

module.exports = User;
