const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  password: { type: DataTypes.STRING(255), allowNull: false },
  nickname: { type: DataTypes.STRING(50), defaultValue: '' },
  phone: { type: DataTypes.STRING(20), defaultValue: '' },
  avatar: { type: DataTypes.STRING(255), defaultValue: '' },
  address: { type: DataTypes.STRING(255), defaultValue: '' }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true
});

module.exports = User;
