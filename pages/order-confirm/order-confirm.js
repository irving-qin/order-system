var app = getApp()
var api = require('../../utils/api')
var cart = require('../../utils/cart')
var util = require('../../utils/util')

Page({
  data: {
    dineType: 'dine_in',
    tableNo: '',
    address: null,
    addresses: [],
    cartSummary: null,
    note: '',
    noteHistory: [],
    usePoints: false,
    pointsBalance: 0,
    pointsToUse: 0,
    pointsDiscount: 0,
    deliveryFee: 0,
    totalAmount: 0,
    // Payment
    userBalance: 0,
    useBalance: true,
    balancePayAmount: 0,
    wechatPayAmount: 0
  },

  onLoad: function (options) {
    var that = this
    var dineType = options.dineType || 'dine_in'
    var tableNo = options.tableNo || ''

    // Load cart summary (synchronous)
    var summary = cart.getCartSummary()

    // Delivery fee: 5 for takeout, 0 for dine-in
    var deliveryFee = dineType === 'takeout' ? 5 : 0

    this.setData({
      dineType: dineType,
      tableNo: tableNo,
      cartSummary: summary,
      deliveryFee: deliveryFee
    })

    this.calculateTotal()

    // Load user points, balance, and addresses asynchronously
    var userInfo = app.globalData.userInfo
    var userId = userInfo ? userInfo.id : ''

    // Load note history from storage
    var noteKey = 'noteHistory_' + userId
    var noteHistory = wx.getStorageSync(noteKey) || []
    this.setData({ noteHistory: noteHistory })

    if (userId) {
      // Load points balance
      api.getUserPoints(userId).then(function (points) {
        var balance = points || (userInfo.points || 0)
        that.setData({ pointsBalance: balance })
      })

      // Load user balance
      api.getUserBalance(userId).then(function (balance) {
        that.setData({ userBalance: balance })
        that.calculatePayment()
      })

      // Load addresses for takeout
      if (dineType === 'takeout') {
        api.getAddresses(userId).then(function (addresses) {
          if ((!addresses || addresses.length === 0) && userInfo.addresses) {
            addresses = userInfo.addresses
          }
          var defaultAddress = null
          if (addresses && addresses.length > 0) {
            for (var i = 0; i < addresses.length; i++) {
              if (addresses[i].isDefault) {
                defaultAddress = addresses[i]
                break
              }
            }
            if (!defaultAddress) {
              defaultAddress = addresses[0]
            }
          }
          that.setData({
            addresses: addresses || [],
            address: defaultAddress
          })
        })
      }
    } else {
      if (userInfo && userInfo.points) {
        this.setData({ pointsBalance: userInfo.points })
      }
      if (userInfo && userInfo.balance != null) {
        this.setData({ userBalance: userInfo.balance })
      }
      if (dineType === 'takeout' && userInfo && userInfo.addresses) {
        var addresses = userInfo.addresses
        var defaultAddr = null
        for (var i = 0; i < addresses.length; i++) {
          if (addresses[i].isDefault) {
            defaultAddr = addresses[i]
            break
          }
        }
        if (!defaultAddr && addresses.length > 0) {
          defaultAddr = addresses[0]
        }
        this.setData({
          addresses: addresses,
          address: defaultAddr
        })
      }
      this.calculatePayment()
    }
  },

  /**
   * Calculate the total order amount
   */
  calculateTotal: function () {
    var summary = this.data.cartSummary
    if (!summary) return

    var subtotal = summary.subtotal || 0
    var packFee = summary.packFee || 0
    var deliveryFee = this.data.deliveryFee || 0
    var pointsDiscount = this.data.pointsDiscount || 0

    var total = subtotal + packFee + deliveryFee - pointsDiscount
    total = Math.round(total * 100) / 100
    if (total < 0) total = 0

    this.setData({ totalAmount: total })
    this.calculatePayment()
  },

  /**
   * Calculate payment split between balance and WeChat
   */
  calculatePayment: function () {
    var total = this.data.totalAmount
    var balance = this.data.userBalance
    var useBalance = this.data.useBalance

    var balancePay = 0
    var wechatPay = total

    if (useBalance && balance > 0) {
      balancePay = Math.min(balance, total)
      balancePay = Math.round(balancePay * 100) / 100
      wechatPay = Math.round((total - balancePay) * 100) / 100
    }

    this.setData({
      balancePayAmount: balancePay,
      wechatPayAmount: wechatPay
    })
  },

  /**
   * Toggle balance payment on/off
   */
  onToggleBalance: function () {
    this.setData({ useBalance: !this.data.useBalance })
    this.calculatePayment()
  },

  /**
   * Toggle points usage on/off
   */
  onTogglePoints: function () {
    var usePoints = !this.data.usePoints

    if (usePoints) {
      var summary = this.data.cartSummary
      var balance = this.data.pointsBalance
      var maxPoints = Math.min(balance, Math.floor(summary.subtotal * 100))
      var discount = Math.round(maxPoints / 100 * 100) / 100

      this.setData({
        usePoints: true,
        pointsToUse: maxPoints,
        pointsDiscount: discount
      })
    } else {
      this.setData({
        usePoints: false,
        pointsToUse: 0,
        pointsDiscount: 0
      })
    }

    this.calculateTotal()
  },

  /**
   * Update note input
   */
  onNoteInput: function (e) {
    this.setData({ note: e.detail.value })
  },

  /**
   * Select a note from history
   */
  onSelectNote: function (e) {
    var note = e.currentTarget.dataset.note
    this.setData({ note: note })
  },

  /**
   * Navigate to address selection
   */
  onSelectAddress: function () {
    var that = this
    var addresses = this.data.addresses

    if (addresses.length === 0) {
      wx.navigateTo({ url: '/pages/address/address?mode=select' })
      return
    }

    var nameList = []
    for (var i = 0; i < addresses.length; i++) {
      nameList.push(addresses[i].name + ' - ' + addresses[i].address)
    }

    wx.showActionSheet({
      itemList: nameList,
      success: function (res) {
        that.setData({ address: addresses[res.tapIndex] })
      }
    })
  },

  /**
   * Submit order
   */
  onSubmit: function () {
    var that = this
    var summary = this.data.cartSummary

    if (!summary || !summary.items || summary.items.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' })
      return
    }

    if (this.data.dineType === 'takeout' && !this.data.address) {
      wx.showToast({ title: '请选择收货地址', icon: 'none' })
      return
    }

    // Save note to history
    var noteContent = this.data.note.trim()
    if (noteContent) {
      this._saveNoteToHistory(noteContent)
    }

    // Build order object
    var orderId = util.generateId()
    var orderNo = util.generateOrderNo()
    var userInfo = app.globalData.userInfo
    var userId = userInfo ? userInfo.id : ''
    var now = util.formatTime(new Date())

    var balancePay = this.data.balancePayAmount
    var wechatPay = this.data.wechatPayAmount
    var paymentMethod = 'wechat'
    if (balancePay > 0 && wechatPay > 0) {
      paymentMethod = 'combined'
    } else if (balancePay > 0 && wechatPay === 0) {
      paymentMethod = 'balance'
    }

    var order = {
      id: orderId,
      orderNo: orderNo,
      userId: userId,
      storeId: app.globalData.currentStoreId || '',
      storeName: '',
      type: this.data.dineType,
      tableNo: this.data.dineType === 'dine_in' ? this.data.tableNo : null,
      address: this.data.dineType === 'takeout' ? this.data.address : null,
      items: summary.items.map(function (item) {
        return {
          dishId: item.dishId,
          name: item.name,
          thumbnail: item.thumbnail,
          price: item.price,
          quantity: item.quantity,
          isPack: item.isPack
        }
      }),
      subtotal: summary.subtotal,
      packFee: summary.packFee,
      deliveryFee: this.data.deliveryFee,
      pointsUsed: this.data.pointsToUse,
      pointsDiscount: this.data.pointsDiscount,
      totalAmount: this.data.totalAmount,
      status: 'unpaid',
      payStatus: 'unpaid',
      paymentMethod: paymentMethod,
      balancePaid: 0,
      wechatPaid: 0,
      payTime: null,
      deleted: false,
      deleteTime: null,
      notes: noteContent ? [{ content: noteContent, createTime: now }] : [],
      review: null,
      refund: null,
      createTime: now
    }

    // Get store name
    var stores = wx.getStorageSync('stores') || []
    // Try mock stores
    try {
      var mockStore = require('../../mock/store')
      var allStores = (mockStore && mockStore.stores) || []
      for (var s = 0; s < allStores.length; s++) {
        if (allStores[s].id === order.storeId) {
          order.storeName = allStores[s].name
          break
        }
      }
    } catch (e) {}

    // Save order first, then simulate payment
    api.saveOrder(order).then(function () {
      // Handle points deduction
      if (that.data.pointsToUse > 0 && userId) {
        return api.usePoints(userId, that.data.pointsToUse, orderId)
      }
    }).then(function () {
      // Simulate payment dialog
      if (wechatPay > 0) {
        // WeChat payment needed - simulate payment dialog
        that._showPaymentDialog(order, userId, balancePay, wechatPay)
      } else {
        // Pure balance payment - process directly
        that._processPayment(order, userId, balancePay, 0)
      }
    })
  },

  /**
   * Show payment simulation dialog
   */
  _showPaymentDialog: function (order, userId, balancePay, wechatPay) {
    var that = this
    wx.showModal({
      title: '确认支付',
      content: (balancePay > 0 ? '余额支付 ¥' + balancePay + '\n' : '') + '微信支付 ¥' + wechatPay + '\n合计 ¥' + order.totalAmount,
      confirmText: '确认支付',
      cancelText: '暂不支付',
      success: function (res) {
        if (res.confirm) {
          that._processPayment(order, userId, balancePay, wechatPay)
        } else {
          // Keep order as unpaid
          wx.showToast({ title: '订单已创建', icon: 'none', duration: 1500 })
          cart.clearCart()
          setTimeout(function () {
            wx.redirectTo({
              url: '/pages/order-detail/order-detail?id=' + order.id,
              fail: function () { wx.switchTab({ url: '/pages/order-list/order-list' }) }
            })
          }, 1500)
        }
      }
    })
  },

  /**
   * Process payment (deduct balance + mark as paid)
   */
  _processPayment: function (order, userId, balancePay, wechatPay) {
    var that = this
    var orderId = order.id

    var chain = Promise.resolve()

    // Deduct balance if needed
    if (balancePay > 0 && userId) {
      chain = chain.then(function () {
        return api.deductBalance(userId, balancePay)
      })
    }

    chain.then(function () {
      // Update order with payment info
      var storedOrders = wx.getStorageSync('orders') || []
      for (var i = 0; i < storedOrders.length; i++) {
        if (storedOrders[i].id === orderId) {
          storedOrders[i].payStatus = 'paid'
          storedOrders[i].status = 'pending'
          storedOrders[i].balancePaid = balancePay
          storedOrders[i].wechatPaid = wechatPay
          storedOrders[i].payTime = util.formatTime(new Date())
          break
        }
      }
      wx.setStorageSync('orders', storedOrders)

      // Earn points
      var earnPoints = Math.floor(order.totalAmount)
      if (earnPoints > 0 && userId) {
        return api.addPoints(userId, earnPoints, orderId, '订单消费获得积分')
      }
    }).then(function () {
      cart.clearCart()

      wx.showToast({ title: '支付成功', icon: 'success', duration: 1500 })

      setTimeout(function () {
        wx.redirectTo({
          url: '/pages/order-detail/order-detail?id=' + orderId,
          fail: function () { wx.switchTab({ url: '/pages/order-list/order-list' }) }
        })
      }, 1500)
    })
  },

  /**
   * Save a note to history (max 5, newest first, no duplicates)
   */
  _saveNoteToHistory: function (note) {
    var userInfo = app.globalData.userInfo
    var userId = userInfo ? userInfo.id : 'anonymous'
    var noteKey = 'noteHistory_' + userId
    var history = wx.getStorageSync(noteKey) || []

    // Remove duplicate if exists
    var idx = history.indexOf(note)
    if (idx > -1) {
      history.splice(idx, 1)
    }

    // Add to front
    history.unshift(note)

    // Keep only 5
    if (history.length > 5) {
      history = history.slice(0, 5)
    }

    wx.setStorageSync(noteKey, history)
    this.setData({ noteHistory: history })
  }
})
