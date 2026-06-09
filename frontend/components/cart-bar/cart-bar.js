Component({
  properties: {
    totalCount: {
      type: Number,
      value: 0
    },
    totalPrice: {
      type: String,
      value: '0.00'
    },
    minPrice: {
      type: Number,
      value: 0
    }
  },
  data: {
    canSettle: false,
    diffPrice: '0.00'
  },
  observers: {
    'totalPrice, minPrice': function (totalPrice, minPrice) {
      var price = parseFloat(totalPrice) || 0;
      var min = parseFloat(minPrice) || 0;
      this.setData({
        canSettle: price >= min,
        diffPrice: (min - price).toFixed(2)
      });
    }
  },
  methods: {
    onTapCart() {
      this.triggerEvent('tapCart');
    },
    onTapSettle() {
      if (this.data.canSettle) {
        this.triggerEvent('settle');
      }
    }
  }
});
