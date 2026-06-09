const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Shop = require('./Shop');
const MenuCategory = require('./MenuCategory');
const MenuItem = require('./MenuItem');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Address = require('./Address');

// 收货地址
Address.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Address, { foreignKey: 'user_id', as: 'addresses' });

// 商家分类
Shop.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Shop, { foreignKey: 'category_id' });

// 菜品分类
MenuCategory.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
Shop.hasMany(MenuCategory, { foreignKey: 'shop_id', as: 'menuCategories' });

// 菜品
MenuItem.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
MenuItem.belongsTo(MenuCategory, { foreignKey: 'menu_category_id', as: 'menuCategory' });
Shop.hasMany(MenuItem, { foreignKey: 'shop_id', as: 'menuItems' });
MenuCategory.hasMany(MenuItem, { foreignKey: 'menu_category_id', as: 'items' });

// 购物车
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
User.hasOne(Cart, { foreignKey: 'user_id' });

// 购物车明细
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
CartItem.belongsTo(MenuItem, { foreignKey: 'menu_item_id', as: 'menuItem' });
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });

// 订单
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Order.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
User.hasMany(Order, { foreignKey: 'user_id' });

// 订单明细
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(MenuItem, { foreignKey: 'menu_item_id', as: 'menuItem' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });

module.exports = {
  sequelize,
  User, Category, Shop, MenuCategory, MenuItem,
  Cart, CartItem, Order, OrderItem, Address
};
