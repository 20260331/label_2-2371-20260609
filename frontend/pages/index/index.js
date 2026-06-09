const { get } = require('../../utils/request');

Page({
  data: {
    categories: [],
    shops: [],
    activeCategoryId: 0,
    keyword: '',
    page: 1,
    limit: 10,
    total: 0,
    loading: false,
    noMore: false
  },

  onLoad() {
    this.loadCategories();
    this.loadShops();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, shops: [], noMore: false });
    this.loadShops().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (!this.data.noMore && !this.data.loading) {
      this.loadMore();
    }
  },

  async loadCategories() {
    try {
      const res = await get('/api/categories');
      if (res.code === 200) {
        const allCategory = { id: 0, name: '全部', icon: '' };
        this.setData({ categories: [allCategory, ...res.data] });
      }
    } catch (e) {
      console.error('加载分类失败', e);
    }
  },

  async loadShops() {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      let url = `/api/shops?page=${this.data.page}&limit=${this.data.limit}`;
      if (this.data.activeCategoryId > 0) {
        url += `&category_id=${this.data.activeCategoryId}`;
      }
      if (this.data.keyword) {
        url += `&keyword=${this.data.keyword}`;
      }

      const res = await get(url);
      if (res.code === 200) {
        const { list, total } = res.data;
        const shops = this.data.page === 1 ? list : [...this.data.shops, ...list];
        this.setData({
          shops,
          total,
          noMore: shops.length >= total,
          loading: false
        });
      }
    } catch (e) {
      console.error('加载商家失败', e);
      this.setData({ loading: false });
    }
  },

  loadMore() {
    this.setData({ page: this.data.page + 1 });
    this.loadShops();
  },

  onCategoryTap(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      activeCategoryId: id,
      page: 1,
      shops: [],
      noMore: false
    });
    this.loadShops();
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.setData({ page: 1, shops: [], noMore: false });
    this.loadShops();
  },

  onClearSearch() {
    this.setData({ keyword: '', page: 1, shops: [], noMore: false });
    this.loadShops();
  }
});
