var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    orders: [],
    filteredOrders: [],
    statusTab: 'all',
    statusTabs: [
      { key: 'all', label: '全部' },
      { key: 'unpaid', label: '待支付' },
      { key: 'pending', label: '待接单' },
      { key: 'cooking', label: '制作中' },
      { key: 'delivering', label: '配送中' },
      { key: 'completed', label: '已完成' }
    ],
    showRefundPanel: false,
    refundOrder: null,
    refundItems: [],
    refundAmount: 0,
    refundReason: ''
  },

  onShow: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    this.loadOrders()
  },

  /**
   * Load ALL orders (not just current user)
   */
  loadOrders: function () {
    var that = this
    var mockOrders = []
    try {
      var mockModule = require('../../mock/orders')
      mockOrders = (mockModule && mockModule.orders) || []
    } catch (e) {
      mockOrders = []
    }
    var storedOrders = wx.getStorageSync('orders') || []
    var allOrders = mockOrders.concat(storedOrders)

    // Sort by createTime descending
    allOrders.sort(function (a, b) {
      return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
    })

    // Attach display fields
    for (var i = 0; i < allOrders.length; i++) {
      var order = allOrders[i]
      order.statusText = that.getStatusText(order.status)
      order.typeText = that.getTypeText(order.type)
      order.displayTime = util.formatTime(order.createTime)
      order.itemsSummary = that.getItemsSummary(order.items)
      var nextAction = that.getNextAction(order.status)
      order.nextActionText = nextAction.text
      order.nextActionStatus = nextAction.status
    }

    this.setData({
      orders: allOrders
    })
    this.filterOrders()
  },

  /**
   * Get items summary text
   */
  getItemsSummary: function (items) {
    if (!items || items.length === 0) return '无菜品'
    var names = []
    for (var i = 0; i < items.length && i < 3; i++) {
      names.push(items[i].name)
    }
    var text = names.join('、')
    if (items.length > 3) {
      text += ' 等' + items.length + '件'
    }
    return text
  },

  /**
   * Tab change handler
   */
  onTabChange: function (e) {
    var key = e.currentTarget.dataset.key
    this.setData({ statusTab: key })
    this.filterOrders()
  },

  /**
   * Filter orders by current tab
   */
  filterOrders: function () {
    var tab = this.data.statusTab
    var orders = this.data.orders

    if (tab === 'all') {
      this.setData({ filteredOrders: orders })
      return
    }

    var statusMap = {
      unpaid: ['unpaid'],
      pending: ['pending'],
      cooking: ['accepted', 'cooking'],
      delivering: ['delivering', 'served'],
      completed: ['completed']
    }

    var statuses = statusMap[tab] || []
    var filtered = []
    for (var i = 0; i < orders.length; i++) {
      for (var j = 0; j < statuses.length; j++) {
        if (orders[i].status === statuses[j]) {
          filtered.push(orders[i])
          break
        }
      }
    }

    this.setData({ filteredOrders: filtered })
  },

  /**
   * Accept an order
   */
  onAccept: function (e) {
    var orderId = e.currentTarget.dataset.id
    this.updateStatus(orderId, 'accepted', '已接单')
  },

  /**
   * Start cooking an order
   */
  onStartCooking: function (e) {
    var orderId = e.currentTarget.dataset.id
    this.updateStatus(orderId, 'cooking', '开始制作')
  },

  /**
   * Mark order as served
   */
  onServed: function (e) {
    var orderId = e.currentTarget.dataset.id
    this.updateStatus(orderId, 'served', '已上菜')
  },

  /**
   * Mark order as delivering
   */
  onDelivering: function (e) {
    var orderId = e.currentTarget.dataset.id
    this.updateStatus(orderId, 'delivering', '配送中')
  },

  /**
   * Mark order as completed
   */
  onComplete: function (e) {
    var orderId = e.currentTarget.dataset.id
    this.updateStatus(orderId, 'completed', '已完成')
  },

  /**
   * Update order status helper
   */
  updateStatus: function (orderId, status, toastText) {
    var that = this
    api.updateOrderStatus(orderId, status).then(function (success) {
      if (success) {
        wx.showToast({ title: toastText, icon: 'success' })
        that.loadOrders()
      } else {
        // Also try updating in mock orders (stored locally)
        var storedOrders = wx.getStorageSync('orders') || []
        // Copy mock order to storage with updated status
        var mockModule = null
        try {
          mockModule = require('../../mock/orders')
        } catch (e) {}
        var mockOrders = (mockModule && mockModule.orders) || []
        for (var i = 0; i < mockOrders.length; i++) {
          if (mockOrders[i].id === orderId) {
            var copy = JSON.parse(JSON.stringify(mockOrders[i]))
            copy.status = status
            copy.updateTime = new Date().toISOString()
            storedOrders.push(copy)
            wx.setStorageSync('orders', storedOrders)
            break
          }
        }
        wx.showToast({ title: toastText, icon: 'success' })
        that.loadOrders()
      }
    })
  },

  /**
   * Perform next action for an order based on status
   */
  onNextAction: function (e) {
    var orderId = e.currentTarget.dataset.id
    var status = e.currentTarget.dataset.status
    var textMap = {
      accepted: '已接单',
      cooking: '开始制作',
      served: '已上菜',
      delivering: '配送中',
      completed: '已完成'
    }
    this.updateStatus(orderId, status, textMap[status] || '已更新')
  },

  /**
   * Show refund panel for an order
   */
  onRefund: function (e) {
    var orderId = e.currentTarget.dataset.id
    var order = null
    for (var i = 0; i < this.data.orders.length; i++) {
      if (this.data.orders[i].id === orderId) {
        order = this.data.orders[i]
        break
      }
    }
    if (!order) return

    this.setData({
      showRefundPanel: true,
      refundOrder: order,
      refundItems: [],
      refundAmount: 0,
      refundReason: ''
    })
  },

  /**
   * Toggle an item in refund selection
   */
  onRefundItemToggle: function (e) {
    var index = e.currentTarget.dataset.index
    var refundItems = this.data.refundItems.slice()
    var pos = refundItems.indexOf(index)

    if (pos > -1) {
      refundItems.splice(pos, 1)
    } else {
      refundItems.push(index)
    }

    // Auto-calculate refund amount based on selected items
    var order = this.data.refundOrder
    var amount = 0
    if (order && order.items) {
      for (var i = 0; i < refundItems.length; i++) {
        var item = order.items[refundItems[i]]
        if (item) {
          amount += (item.price || 0) * (item.quantity || 1)
        }
      }
    }

    this.setData({
      refundItems: refundItems,
      refundAmount: amount
    })
  },

  /**
   * Manual refund amount input
   */
  onRefundAmountInput: function (e) {
    this.setData({
      refundAmount: parseFloat(e.detail.value) || 0
    })
  },

  /**
   * Refund reason input
   */
  onRefundReasonInput: function (e) {
    this.setData({
      refundReason: e.detail.value
    })
  },

  /**
   * Submit refund
   */
  onSubmitRefund: function () {
    var order = this.data.refundOrder
    if (!order) return

    if (this.data.refundAmount <= 0) {
      wx.showToast({ title: '请输入退款金额', icon: 'none' })
      return
    }
    if (!this.data.refundReason.trim()) {
      wx.showToast({ title: '请填写退款原因', icon: 'none' })
      return
    }

    var refundData = {
      items: [],
      amount: this.data.refundAmount,
      reason: this.data.refundReason,
      createTime: new Date().toISOString()
    }

    // Collect selected refund items
    var refundItems = this.data.refundItems
    if (order.items) {
      for (var i = 0; i < refundItems.length; i++) {
        var item = order.items[refundItems[i]]
        if (item) {
          refundData.items.push({
            dishId: item.dishId,
            name: item.name,
            quantity: item.quantity
          })
        }
      }
    }

    // Save refund to order in storage
    var storedOrders = wx.getStorageSync('orders') || []
    var found = false
    for (var j = 0; j < storedOrders.length; j++) {
      if (storedOrders[j].id === order.id) {
        storedOrders[j].refund = refundData
        found = true
        break
      }
    }

    if (!found) {
      // Copy from mock and add refund
      var copy = JSON.parse(JSON.stringify(order))
      copy.refund = refundData
      storedOrders.push(copy)
    }

    wx.setStorageSync('orders', storedOrders)

    var that = this
    wx.showToast({
      title: '退款成功',
      icon: 'success',
      success: function () {
        that.setData({
          showRefundPanel: false,
          refundOrder: null,
          refundItems: [],
          refundAmount: 0,
          refundReason: ''
        })
        that.loadOrders()
      }
    })
  },

  /**
   * Cancel refund panel
   */
  onRefundCancel: function () {
    this.setData({
      showRefundPanel: false,
      refundOrder: null,
      refundItems: [],
      refundAmount: 0,
      refundReason: ''
    })
  },

  /**
   * Get next action button text and target status
   */
  getNextAction: function (status) {
    var map = {
      unpaid: { text: '', status: '' },
      pending: { text: '接单', status: 'accepted' },
      accepted: { text: '开始制作', status: 'cooking' },
      cooking: { text: '已上菜', status: 'served' },
      served: { text: '已完成', status: 'completed' },
      delivering: { text: '已完成', status: 'completed' },
      completed: { text: '', status: '' }
    }
    return map[status] || { text: '', status: '' }
  },

  /**
   * Status text mapping
   */
  getStatusText: function (status) {
    var map = {
      unpaid: '待支付',
      pending: '待接单',
      accepted: '已接单',
      cooking: '制作中',
      served: '已上菜',
      delivering: '配送中',
      completed: '已完成'
    }
    return map[status] || '未知'
  },

  /**
   * Order type text mapping
   */
  getTypeText: function (type) {
    var map = {
      dine_in: '堂食',
      takeout: '外卖',
      dine_in_pack: '堂食+打包'
    }
    return map[type] || '其他'
  }
})
