var api = require('../../utils/api.js')
var cartUtil = require('../../utils/cart.js')

Page({
  data: {
    orders: [],
    filteredOrders: [],
    statusTabs: [
      { key: 'all', label: '全部' },
      { key: 'unpaid', label: '待支付' },
      { key: 'pending', label: '待处理' },
      { key: 'cooking', label: '制作中' },
      { key: 'completed', label: '已完成' }
    ],
    currentTab: 'all',
    searchKeyword: ''
  },

  onShow: function () {
    var app = getApp()
    var self = this
    var userId = ''
    if (app.globalData.userInfo) {
      userId = app.globalData.userInfo.id || app.globalData.userInfo.userId || ''
    }

    api.getOrders(userId).then(function (orders) {
      orders = orders || []

      // Filter out deleted orders for user view
      orders = orders.filter(function (o) {
        return !o.deleted
      })

      // Sort by createTime descending
      orders.sort(function (a, b) {
        var timeA = a.createTime || a.orderTime || ''
        var timeB = b.createTime || b.orderTime || ''
        if (timeA > timeB) return -1
        if (timeA < timeB) return 1
        return 0
      })

      // Attach statusText and itemsSummary to each order
      for (var i = 0; i < orders.length; i++) {
        orders[i].statusText = self.getStatusText(orders[i].status)
        // Build items summary text
        var names = []
        for (var j = 0; j < orders[i].items.length && j < 3; j++) {
          names.push(orders[i].items[j].name)
        }
        var summary = names.join('、')
        if (orders[i].items.length > 3) {
          summary += '等' + orders[i].items.length + '件'
        }
        orders[i].itemsSummary = summary
      }

      self.setData({ orders: orders })
      self.filterOrders()
    })
  },

  onTabChange: function (e) {
    var key = e.currentTarget.dataset.key
    this.setData({ currentTab: key })
    this.filterOrders()
  },

  onSearchInput: function (e) {
    this.setData({ searchKeyword: e.detail.value })
    this.filterOrders()
  },

  onClearSearch: function () {
    this.setData({ searchKeyword: '' })
    this.filterOrders()
  },

  filterOrders: function () {
    var orders = this.data.orders
    var tab = this.data.currentTab
    var keyword = this.data.searchKeyword.trim().toLowerCase()
    var statusList = this.getStatusList(tab)

    var filtered = []
    for (var i = 0; i < orders.length; i++) {
      var order = orders[i]

      // Filter by status
      if (statusList.length > 0) {
        var statusMatch = false
        for (var s = 0; s < statusList.length; s++) {
          if (order.status === statusList[s]) {
            statusMatch = true
            break
          }
        }
        if (!statusMatch) continue
      }

      // Filter by keyword
      if (keyword) {
        var keywordMatch = false
        var orderNo = (order.orderNo || order.id || '').toLowerCase()
        if (orderNo.indexOf(keyword) > -1) keywordMatch = true

        if (!keywordMatch && order.items && order.items.length > 0) {
          for (var j = 0; j < order.items.length; j++) {
            var itemName = (order.items[j].name || '').toLowerCase()
            if (itemName.indexOf(keyword) > -1) {
              keywordMatch = true
              break
            }
          }
        }
        if (!keywordMatch) continue
      }

      filtered.push(order)
    }

    this.setData({ filteredOrders: filtered })
  },

  /**
   * Reorder: add items from past order to cart
   */
  onReorder: function (e) {
    var order = e.detail.order
    if (!order || !order.items || order.items.length === 0) {
      wx.showToast({ title: '订单数据异常', icon: 'none' })
      return
    }

    cartUtil.clearCart()
    for (var i = 0; i < order.items.length; i++) {
      var item = order.items[i]
      var dish = {
        id: item.dishId || item.id,
        name: item.name,
        price: item.price,
        thumbnail: item.thumbnail || ''
      }
      for (var q = 0; q < (item.quantity || 1); q++) {
        cartUtil.addItem(dish, order.storeId || '')
      }
    }

    wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1500 })
    wx.switchTab({ url: '/pages/index/index' })
  },

  /**
   * Delete order (soft delete with confirmation)
   */
  onDeleteOrder: function (e) {
    var order = e.detail.order
    if (!order) return

    var self = this
    wx.showModal({
      title: '删除订单',
      content: '确定删除该订单吗？删除后将不再显示在订单列表中。',
      confirmText: '确定删除',
      confirmColor: '#ff4d4f',
      success: function (res) {
        if (res.confirm) {
          api.deleteOrder(order.id).then(function () {
            wx.showToast({ title: '订单已删除', icon: 'success' })
            self.onShow()
          })
        }
      }
    })
  },

  /**
   * Continue payment for unpaid order
   */
  onContinuePay: function (e) {
    var order = e.detail.order
    if (!order) return

    wx.navigateTo({
      url: '/pages/order-detail/order-detail?id=' + order.id
    })
  },

  getStatusText: function (status) {
    var map = {
      unpaid: '待支付',
      pending: '待确认',
      accepted: '已接单',
      cooking: '制作中',
      delivering: '配送中',
      served: '已上菜',
      completed: '已完成'
    }
    return map[status] || '未知状态'
  },

  getStatusList: function (tabKey) {
    var map = {
      all: [],
      unpaid: ['unpaid'],
      pending: ['pending', 'accepted'],
      cooking: ['cooking', 'delivering'],
      completed: ['completed', 'served']
    }
    return map[tabKey] || []
  }
})
