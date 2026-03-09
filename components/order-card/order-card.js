Component({
  properties: {
    order: {
      type: Object,
      value: {
        id: '',
        storeName: '',
        status: '',
        statusText: '',
        items: [],
        totalAmount: 0,
        orderTime: '',
        totalCount: 0,
        itemsSummary: ''
      }
    }
  },

  data: {
    statusColorMap: {
      unpaid: '#ff4d4f',
      pending: '#ff8800',
      accepted: '#1890ff',
      cooking: '#1890ff',
      served: '#52c41a',
      delivering: '#1890ff',
      completed: '#52c41a'
    }
  },

  methods: {
    onTap: function () {
      var orderId = this.data.order.id;
      wx.navigateTo({
        url: '/pages/order-detail/order-detail?id=' + orderId
      });
    },

    onReorder: function () {
      this.triggerEvent('reorder', { order: this.data.order });
    },

    onDelete: function () {
      this.triggerEvent('delete', { order: this.data.order });
    },

    onContinuePay: function () {
      this.triggerEvent('continuepay', { order: this.data.order });
    }
  }
});
