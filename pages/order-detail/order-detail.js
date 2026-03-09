var api = require('../../utils/api.js')
var util = require('../../utils/util.js')

Page({
  data: {
    order: null,
    canAddNote: false,
    canReview: false,
    canDelete: false,
    canContinuePay: false,
    showNoteInput: false,
    newNote: '',
    showReviewPanel: false,
    reviewRating: 5,
    reviewContent: '',
    reviewTags: ['好吃', '上菜快', '服务好', '环境好', '分量足'],
    selectedReviewTags: []
  },

  onLoad: function (options) {
    if (!options || !options.id) {
      wx.showToast({ title: '订单不存在', icon: 'none' })
      return
    }
    this.orderId = options.id
    this.loadOrder()
  },

  loadOrder: function () {
    var that = this
    api.getOrder(this.orderId).then(function (order) {
      if (!order) {
        wx.showToast({ title: '订单不存在', icon: 'none' })
        return
      }

      order.statusText = that.getStatusText(order.status)
      order.statusColor = that.getStatusColor(order.status)

      var totalCount = 0
      if (order.items) {
        for (var i = 0; i < order.items.length; i++) {
          totalCount += (order.items[i].quantity || 1)
        }
      }
      order.totalCount = totalCount

      order.subtotalDisplay = that._formatPrice(order.subtotal || order.totalAmount || 0)
      order.packFeeDisplay = that._formatPrice(order.packFee || 0)
      order.deliveryFeeDisplay = that._formatPrice(order.deliveryFee || 0)
      order.pointsDiscountDisplay = that._formatPrice(order.pointsDiscount || 0)
      order.totalAmountDisplay = that._formatPrice(order.totalAmount || 0)

      var isFinished = order.status === 'completed' || order.status === 'served'
      var canAddNote = !isFinished && order.status !== 'unpaid'
      var canReview = isFinished && !order.review && !order.deleted
      var canDelete = (isFinished || order.status === 'unpaid') && !order.deleted
      var canContinuePay = order.status === 'unpaid'

      that.setData({
        order: order,
        canAddNote: canAddNote,
        canReview: canReview,
        canDelete: canDelete,
        canContinuePay: canContinuePay
      })
    })
  },

  _formatPrice: function (val) {
    return parseFloat(val).toFixed(2)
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

  getStatusColor: function (status) {
    var map = {
      unpaid: '#ff4d4f',
      pending: '#ff8800',
      accepted: '#1890ff',
      cooking: '#1890ff',
      delivering: '#1890ff',
      served: '#52c41a',
      completed: '#52c41a'
    }
    return map[status] || '#999999'
  },

  // =================== Continue Payment ===================

  onContinuePay: function () {
    var that = this
    var order = this.data.order
    if (!order || order.status !== 'unpaid') return

    var app = getApp()
    var userInfo = app.globalData.userInfo
    var userId = userInfo ? userInfo.id : ''

    // Load user balance for payment
    api.getUserBalance(userId).then(function (balance) {
      var total = order.totalAmount
      var balancePay = Math.min(balance, total)
      balancePay = Math.round(balancePay * 100) / 100
      var wechatPay = Math.round((total - balancePay) * 100) / 100

      var content = ''
      if (balancePay > 0) content += '余额支付 ¥' + balancePay + '\n'
      if (wechatPay > 0) content += '微信支付 ¥' + wechatPay + '\n'
      content += '合计 ¥' + total

      wx.showModal({
        title: '继续支付',
        content: content,
        confirmText: '确认支付',
        cancelText: '取消',
        success: function (res) {
          if (res.confirm) {
            that._doPayment(order, userId, balancePay, wechatPay)
          }
        }
      })
    })
  },

  _doPayment: function (order, userId, balancePay, wechatPay) {
    var that = this
    var orderId = order.id

    var chain = Promise.resolve()

    if (balancePay > 0 && userId) {
      chain = chain.then(function () {
        return api.deductBalance(userId, balancePay)
      })
    }

    chain.then(function () {
      // Update order payment info
      var storedOrders = wx.getStorageSync('orders') || []
      var found = false
      for (var i = 0; i < storedOrders.length; i++) {
        if (storedOrders[i].id === orderId) {
          storedOrders[i].payStatus = 'paid'
          storedOrders[i].status = 'pending'
          storedOrders[i].balancePaid = balancePay
          storedOrders[i].wechatPaid = wechatPay
          storedOrders[i].paymentMethod = (balancePay > 0 && wechatPay > 0) ? 'combined' : (balancePay > 0 ? 'balance' : 'wechat')
          storedOrders[i].payTime = util.formatTime(new Date())
          found = true
          break
        }
      }

      // If order was from mock, copy to storage
      if (!found) {
        var mockOrders = require('../../mock/orders')
        var orders = (mockOrders && mockOrders.orders) || []
        for (var j = 0; j < orders.length; j++) {
          if (orders[j].id === orderId) {
            var copy = JSON.parse(JSON.stringify(orders[j]))
            copy.payStatus = 'paid'
            copy.status = 'pending'
            copy.balancePaid = balancePay
            copy.wechatPaid = wechatPay
            copy.paymentMethod = (balancePay > 0 && wechatPay > 0) ? 'combined' : (balancePay > 0 ? 'balance' : 'wechat')
            copy.payTime = util.formatTime(new Date())
            storedOrders.push(copy)
            break
          }
        }
      }

      wx.setStorageSync('orders', storedOrders)

      // Earn points
      var earnPoints = Math.floor(order.totalAmount)
      if (earnPoints > 0 && userId) {
        return api.addPoints(userId, earnPoints, orderId, '订单消费获得积分')
      }
    }).then(function () {
      wx.showToast({ title: '支付成功', icon: 'success' })
      that.loadOrder()
    })
  },

  // =================== Delete Order ===================

  onDeleteOrder: function () {
    var that = this
    var order = this.data.order
    if (!order) return

    wx.showModal({
      title: '删除订单',
      content: '确定删除该订单吗？删除后将不再显示在您的订单列表中。',
      confirmText: '确定删除',
      confirmColor: '#ff4d4f',
      success: function (res) {
        if (res.confirm) {
          api.deleteOrder(order.id).then(function () {
            wx.showToast({ title: '订单已删除', icon: 'success' })
            setTimeout(function () {
              wx.navigateBack()
            }, 1500)
          })
        }
      }
    })
  },

  // =================== Notes ===================

  onAddNote: function () {
    this.setData({ showNoteInput: true, newNote: '' })
  },

  onNoteInput: function (e) {
    this.setData({ newNote: e.detail.value })
  },

  onSubmitNote: function () {
    var content = this.data.newNote.trim()
    if (!content) {
      wx.showToast({ title: '请输入备注内容', icon: 'none' })
      return
    }

    var that = this
    api.addOrderNote(this.data.order.id, content).then(function () {
      that.loadOrder()
      that.setData({ showNoteInput: false, newNote: '' })
      wx.showToast({ title: '备注已添加', icon: 'success' })
    })
  },

  // =================== Review ===================

  onShowReview: function () {
    this.setData({
      showReviewPanel: true,
      reviewRating: 5,
      reviewContent: '',
      selectedReviewTags: []
    })
  },

  onStarTap: function (e) {
    this.setData({ reviewRating: parseInt(e.currentTarget.dataset.star, 10) })
  },

  onReviewInput: function (e) {
    this.setData({ reviewContent: e.detail.value })
  },

  onToggleReviewTag: function (e) {
    var tag = e.currentTarget.dataset.tag
    var selected = this.data.selectedReviewTags.slice()
    var idx = selected.indexOf(tag)
    if (idx > -1) {
      selected.splice(idx, 1)
    } else {
      selected.push(tag)
    }
    this.setData({ selectedReviewTags: selected })
  },

  onSubmitReview: function () {
    var review = {
      rating: this.data.reviewRating,
      content: this.data.reviewContent.trim(),
      tags: this.data.selectedReviewTags,
      createTime: this._formatTime(new Date())
    }

    var that = this
    api.addOrderReview(this.data.order.id, review).then(function () {
      that.loadOrder()
      that.setData({
        showReviewPanel: false,
        reviewContent: '',
        selectedReviewTags: []
      })
      wx.showToast({ title: '评价已提交', icon: 'success' })
    })
  },

  // =================== Utilities ===================

  onCopyOrderNo: function () {
    var orderNo = this.data.order.orderNo || this.data.order.id || ''
    wx.setClipboardData({
      data: orderNo,
      success: function () {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  _formatTime: function (date) {
    var y = date.getFullYear()
    var m = this._pad(date.getMonth() + 1)
    var d = this._pad(date.getDate())
    var h = this._pad(date.getHours())
    var min = this._pad(date.getMinutes())
    var s = this._pad(date.getSeconds())
    return y + '-' + m + '-' + d + ' ' + h + ':' + min + ':' + s
  },

  _pad: function (n) {
    return n < 10 ? '0' + n : '' + n
  }
})
