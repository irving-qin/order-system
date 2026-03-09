Component({
  properties: {
    cartItems: {
      type: Array,
      value: []
    },
    cartTotal: {
      type: Number,
      value: 0
    },
    cartCount: {
      type: Number,
      value: 0
    }
  },

  data: {
    showDetail: false
  },

  methods: {
    toggleDetail: function () {
      if (this.data.cartItems.length === 0) {
        return;
      }
      this.setData({
        showDetail: !this.data.showDetail
      });
    },

    hideDetail: function () {
      this.setData({
        showDetail: false
      });
    },

    onAdd: function (e) {
      var dish = e.currentTarget.dataset.dish;
      this.triggerEvent('add', { dishId: dish.dishId });
    },

    onMinus: function (e) {
      var dish = e.currentTarget.dataset.dish;
      this.triggerEvent('minus', { dishId: dish.dishId });
    },

    onClear: function () {
      this.setData({
        showDetail: false
      });
      this.triggerEvent('clear');
    },

    onCheckout: function () {
      if (!this.data.cartItems || this.data.cartItems.length === 0) {
        return;
      }
      wx.navigateTo({
        url: '/pages/cart/cart'
      });
    }
  }
});
