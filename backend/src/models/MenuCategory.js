const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MenuCategory = sequelize.define('MenuCategory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  shop_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(50), allowNull: false },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'menu_categories',
  timestamps: false
});

module.exports = MenuCategory;
