const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shop = sequelize.define('Shop', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  image: { type: DataTypes.STRING(255), defaultValue: '' },
  category_id: { type: DataTypes.INTEGER, allowNull: false },
  rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 5.0 },
  monthly_sales: { type: DataTypes.INTEGER, defaultValue: 0 },
  delivery_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  min_price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  delivery_time: { type: DataTypes.INTEGER, defaultValue: 30 },
  address: { type: DataTypes.STRING(255), defaultValue: '' },
  phone: { type: DataTypes.STRING(20), defaultValue: '' },
  status: { type: DataTypes.TINYINT, defaultValue: 1 }
}, {
  tableName: 'shops',
  timestamps: true,
  underscored: true
});

module.exports = Shop;
