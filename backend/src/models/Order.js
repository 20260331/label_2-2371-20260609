const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_no: { type: DataTypes.STRING(32), unique: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  shop_id: { type: DataTypes.INTEGER, allowNull: false },
  total_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  delivery_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  actual_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  address: { type: DataTypes.STRING(255), allowNull: false },
  phone: { type: DataTypes.STRING(20), allowNull: false },
  remark: { type: DataTypes.STRING(255), defaultValue: '' },
  status: {
    type: DataTypes.ENUM('pending', 'paid', 'preparing', 'delivering', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending'
  }
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true
});

module.exports = Order;
