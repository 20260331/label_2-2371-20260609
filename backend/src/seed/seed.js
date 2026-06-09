const bcrypt = require('bcryptjs');
const {
  User, Category, Shop, MenuCategory, MenuItem
} = require('../models');

async function seed() {
  try {
    // 检查是否已有数据
    const userCount = await User.count();
    if (userCount > 0) {
      console.log('数据库已有数据，跳过种子数据');
      return;
    }

    console.log('开始插入种子数据...');
    const salt = await bcrypt.genSalt(10);

    // ===== 1. 用户 =====
    await User.bulkCreate([
      { username: 'user1', password: await bcrypt.hash('123456', salt), nickname: '张小明', phone: '13800138001', address: '学生宿舍3号楼301' },
      { username: 'user2', password: await bcrypt.hash('123456', salt), nickname: '李小红', phone: '13800138002', address: '教师公寓2栋502' }
    ]);

    // ===== 2. 商家分类 =====
    await Category.bulkCreate([
      { name: '美食', icon: '/images/cat-food.png', sort_order: 1 },
      { name: '饮品', icon: '/images/cat-drink.png', sort_order: 2 },
      { name: '甜点', icon: '/images/cat-dessert.png', sort_order: 3 },
      { name: '快餐', icon: '/images/cat-fast.png', sort_order: 4 },
      { name: '套餐', icon: '/images/cat-combo.png', sort_order: 5 },
      { name: '夜宵', icon: '/images/cat-night.png', sort_order: 6 }
    ]);

    // ===== 3. 商家 =====
    await Shop.bulkCreate([
      { name: '好味餐厅', image: '/images/shop-1.png', category_id: 1, rating: 4.8, monthly_sales: 1234, delivery_fee: 3.00, min_price: 20.00, delivery_time: 30, address: '大学城美食街18号', phone: '020-88881111', status: 1 },
      { name: '快乐奶茶', image: '/images/shop-2.png', category_id: 2, rating: 4.6, monthly_sales: 890, delivery_fee: 5.00, min_price: 15.00, delivery_time: 25, address: '大学城商业广场B区', phone: '020-88882222', status: 1 },
      { name: '甜蜜烘焙', image: '/images/shop-3.png', category_id: 3, rating: 4.9, monthly_sales: 567, delivery_fee: 4.00, min_price: 25.00, delivery_time: 35, address: '大学城文化路66号', phone: '020-88883333', status: 1 },
      { name: '闪电快餐', image: '/images/shop-4.png', category_id: 4, rating: 4.5, monthly_sales: 2345, delivery_fee: 2.00, min_price: 15.00, delivery_time: 20, address: '大学城科技园1楼', phone: '020-88884444', status: 1 }
    ]);

    // ===== 4. 菜品分类 =====
    // 好味餐厅
    await MenuCategory.bulkCreate([
      { shop_id: 1, name: '热销推荐', sort_order: 1 },
      { shop_id: 1, name: '经典炒菜', sort_order: 2 },
      { shop_id: 1, name: '主食', sort_order: 3 },
      { shop_id: 1, name: '饮品', sort_order: 4 }
    ]);
    // 快乐奶茶
    await MenuCategory.bulkCreate([
      { shop_id: 2, name: '招牌奶茶', sort_order: 1 },
      { shop_id: 2, name: '水果茶', sort_order: 2 },
      { shop_id: 2, name: '咖啡', sort_order: 3 }
    ]);
    // 甜蜜烘焙
    await MenuCategory.bulkCreate([
      { shop_id: 3, name: '人气蛋糕', sort_order: 1 },
      { shop_id: 3, name: '面包', sort_order: 2 },
      { shop_id: 3, name: '西点', sort_order: 3 }
    ]);
    // 闪电快餐
    await MenuCategory.bulkCreate([
      { shop_id: 4, name: '超值套餐', sort_order: 1 },
      { shop_id: 4, name: '汉堡', sort_order: 2 },
      { shop_id: 4, name: '小食', sort_order: 3 },
      { shop_id: 4, name: '饮品', sort_order: 4 }
    ]);

    // ===== 5. 菜品 =====
    // 好味餐厅
    await MenuItem.bulkCreate([
      { shop_id: 1, menu_category_id: 1, name: '宫保鸡丁', image: '/images/menu/gbjd.png', price: 28.00, description: '经典川味，鸡丁嫩滑，花生酥脆', monthly_sales: 456, status: 1 },
      { shop_id: 1, menu_category_id: 1, name: '鱼香肉丝', image: '/images/menu/yxrs.png', price: 26.00, description: '酸甜适口，肉丝鲜嫩', monthly_sales: 389, status: 1 },
      { shop_id: 1, menu_category_id: 2, name: '麻婆豆腐', image: '/images/menu/mpdf.png', price: 18.00, description: '麻辣鲜香，豆腐入味', monthly_sales: 234, status: 1 },
      { shop_id: 1, menu_category_id: 2, name: '番茄炒蛋', image: '/images/menu/fqcd.png', price: 16.00, description: '家常美味，酸甜可口', monthly_sales: 567, status: 1 },
      { shop_id: 1, menu_category_id: 2, name: '酸辣土豆丝', image: '/images/menu/sltds.png', price: 14.00, description: '酸辣爽口，下饭神器', monthly_sales: 321, status: 1 },
      { shop_id: 1, menu_category_id: 3, name: '米饭', image: '/images/menu/mf.png', price: 2.00, description: '优质东北大米', monthly_sales: 890, status: 1 },
      { shop_id: 1, menu_category_id: 3, name: '炒面', image: '/images/menu/cm.png', price: 15.00, description: '特制酱料炒面', monthly_sales: 178, status: 1 },
      { shop_id: 1, menu_category_id: 4, name: '可乐', image: '/images/menu/kl.png', price: 5.00, description: '冰镇可口可乐', monthly_sales: 234, status: 1 }
    ]);
    // 快乐奶茶
    await MenuItem.bulkCreate([
      { shop_id: 2, menu_category_id: 5, name: '珍珠奶茶', image: '/images/menu/zpnc.png', price: 12.00, description: '经典珍珠奶茶，Q弹珍珠', monthly_sales: 678, status: 1 },
      { shop_id: 2, menu_category_id: 5, name: '芋泥波波奶茶', image: '/images/menu/ynbb.png', price: 16.00, description: '香浓芋泥搭配波波', monthly_sales: 456, status: 1 },
      { shop_id: 2, menu_category_id: 5, name: '黑糖鹿角奶茶', image: '/images/menu/htlj.png', price: 15.00, description: '手炒黑糖，浓郁奶香', monthly_sales: 345, status: 1 },
      { shop_id: 2, menu_category_id: 6, name: '芒果冰沙', image: '/images/menu/mgbs.png', price: 18.00, description: '新鲜芒果打制', monthly_sales: 234, status: 1 },
      { shop_id: 2, menu_category_id: 6, name: '柠檬绿茶', image: '/images/menu/nmlc.png', price: 10.00, description: '清爽柠檬配绿茶', monthly_sales: 567, status: 1 },
      { shop_id: 2, menu_category_id: 7, name: '美式咖啡', image: '/images/menu/mskf.png', price: 15.00, description: '现磨咖啡豆', monthly_sales: 123, status: 1 },
      { shop_id: 2, menu_category_id: 7, name: '拿铁', image: '/images/menu/nt.png', price: 18.00, description: '浓缩咖啡加牛奶', monthly_sales: 189, status: 1 }
    ]);
    // 甜蜜烘焙
    await MenuItem.bulkCreate([
      { shop_id: 3, menu_category_id: 8, name: '提拉米苏', image: '/images/menu/tlms.png', price: 28.00, description: '意式经典，层层丝滑', monthly_sales: 234, status: 1 },
      { shop_id: 3, menu_category_id: 8, name: '芒果慕斯', image: '/images/menu/mgms.png', price: 25.00, description: '新鲜芒果慕斯蛋糕', monthly_sales: 189, status: 1 },
      { shop_id: 3, menu_category_id: 8, name: '巧克力熔岩蛋糕', image: '/images/menu/qklry.png', price: 32.00, description: '外酥内软，巧克力爆浆', monthly_sales: 156, status: 1 },
      { shop_id: 3, menu_category_id: 9, name: '牛角面包', image: '/images/menu/njmb.png', price: 8.00, description: '法式牛角包，酥脆可口', monthly_sales: 345, status: 1 },
      { shop_id: 3, menu_category_id: 9, name: '全麦吐司', image: '/images/menu/qmts.png', price: 12.00, description: '健康全麦，松软细腻', monthly_sales: 234, status: 1 },
      { shop_id: 3, menu_category_id: 10, name: '蛋挞', image: '/images/menu/dt.png', price: 6.00, description: '葡式蛋挞，外酥里嫩', monthly_sales: 456, status: 1 },
      { shop_id: 3, menu_category_id: 10, name: '泡芙', image: '/images/menu/pf.png', price: 8.00, description: '奶油泡芙，入口即化', monthly_sales: 278, status: 1 }
    ]);
    // 闪电快餐
    await MenuItem.bulkCreate([
      { shop_id: 4, menu_category_id: 11, name: '经典套餐A', image: '/images/menu/tca.png', price: 25.00, description: '汉堡+薯条+可乐', monthly_sales: 567, status: 1 },
      { shop_id: 4, menu_category_id: 11, name: '豪华套餐B', image: '/images/menu/tcb.png', price: 35.00, description: '双层汉堡+大薯+果汁', monthly_sales: 345, status: 1 },
      { shop_id: 4, menu_category_id: 12, name: '经典牛肉堡', image: '/images/menu/nrb.png', price: 18.00, description: '100%纯牛肉饼', monthly_sales: 456, status: 1 },
      { shop_id: 4, menu_category_id: 12, name: '香辣鸡腿堡', image: '/images/menu/xljt.png', price: 16.00, description: '香辣脆皮鸡腿', monthly_sales: 389, status: 1 },
      { shop_id: 4, menu_category_id: 13, name: '薯条（大份）', image: '/images/menu/st.png', price: 10.00, description: '金黄酥脆薯条', monthly_sales: 678, status: 1 },
      { shop_id: 4, menu_category_id: 13, name: '鸡块（6块）', image: '/images/menu/jk.png', price: 12.00, description: '外酥里嫩鸡块', monthly_sales: 456, status: 1 },
      { shop_id: 4, menu_category_id: 14, name: '可口可乐', image: '/images/menu/kkkl.png', price: 5.00, description: '冰镇可乐', monthly_sales: 789, status: 1 },
      { shop_id: 4, menu_category_id: 14, name: '鲜榨橙汁', image: '/images/menu/xzcz.png', price: 12.00, description: '新鲜橙子现榨', monthly_sales: 234, status: 1 }
    ]);

    console.log('种子数据插入完成！');
    console.log('测试账号: user1/123456, user2/123456');
  } catch (error) {
    console.error('种子数据插入失败:', error.message);
  }
}

module.exports = seed;
