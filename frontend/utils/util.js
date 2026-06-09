// 格式化价格
const formatPrice = (price) => parseFloat(price).toFixed(2);

// 格式化时间
const formatTime = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const pad = (n) => n < 10 ? '0' + n : '' + n;

// 订单状态文字映射
const orderStatusMap = {
  pending: '待支付',
  paid: '已支付',
  preparing: '商家备餐',
  delivering: '配送中',
  completed: '已完成',
  cancelled: '已取消'
};

module.exports = { formatPrice, formatTime, orderStatusMap };
