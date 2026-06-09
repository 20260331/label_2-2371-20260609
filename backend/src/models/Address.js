const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Address = sequelize.define('Address', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '联系人姓名'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '联系电话'
  },
  province: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '省份'
  },
  city: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '城市'
  },
  district: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '区/县'
  },
  detail: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '详细地址'
  },
  is_default: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否默认地址：0否 1是'
  },
  tag: {
    type: DataTypes.STRING(20),
    defaultValue: '',
    comment: '地址标签：家、公司、学校等'
  }
}, {
  tableName: 'addresses',
  timestamps: true,
  underscored: true
});

module.exports = Address;
