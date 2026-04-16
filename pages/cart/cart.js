var app = getApp()
var cart = require('../../utils/cart')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    cartItems: [],
    dineType: 'dine_in',
    tableNo: '',
    subtotal: 0,
    packFee: 0,
    deliveryFee: 0,
    totalAmount: 0,

    // Address (takeout)
    address: null,
    addresses: [],

    // Order note
    note: '',
    noteHistory: [],

    // Points
    usePoints: false,
    pointsBalance: 0,
    pointsToUse: 0,
    pointsDiscount: 0,

    // Stock check
    unavailableItems: []
  },

  onShow: function () {
    this.refreshData()
    this.loadUserData()
  },

  // =================== Data Loading ===================

  refreshData: function () {
    var summary = cart.getCartSummary()
    var dineType = this.data.dineType
    var deliveryFee = dineType === 'takeout' ? 5 : 0

    // For takeout, all items are packed -> packFee = 0.5 * total quantity
    var packFee = summary.packFee
    if (dineType === 'takeout') {
      packFee = 0
      for (var i = 0; i < summary.items.length; i++) {
        packFee += 0.5 * summary.items[i].quantity
      }
      packFee = Math.round(packFee * 100) / 100
    }

    var total = summary.subtotal + packFee + deliveryFee - this.data.pointsDiscount
    total = Math.round(total * 100) / 100
    if (total < 0) total = 0

    this.setData({
      cartItems: summary.items,
      subtotal: summary.subtotal,
      packFee: packFee,
      deliveryFee: deliveryFee,
      totalAmount: total
    })
  },

  loadUserData: function () {
    var userInfo = app.globalData.userInfo
    if (!userInfo) return

    var userId = userInfo.id || ''

    // Load note history
    var noteKey = 'noteHistory_' + userId
    var noteHistory = wx.getStorageSync(noteKey) || []
    this.setData({ noteHistory: noteHistory })

    // Load points
    var points = userInfo.points || 0
    var storedPoints = wx.getStorageSync('points_' + userId)
    if (storedPoints != null) points = storedPoints
    this.setData({ pointsBalance: points })

    // Load addresses from userInfo (address page saves here)
    var addresses = (userInfo.addresses && userInfo.addresses.length > 0)
      ? userInfo.addresses : []
    var defaultAddress = null
    for (var i = 0; i < addresses.length; i++) {
      if (addresses[i].isDefault) {
        defaultAddress = addresses[i]
        break
      }
    }
    if (!defaultAddress && addresses.length > 0) {
      defaultAddress = addresses[0]
    }
    this.setData({
      addresses: addresses,
      address: defaultAddress
    })
  },

  // =================== Cart Operations ===================

  onAddItem: function (e) {
    var dishId = e.currentTarget.dataset.dishid
    var items = this.data.cartItems
    for (var i = 0; i < items.length; i++) {
      if (items[i].dishId === dishId) {
        cart.updateQuantity(dishId, items[i].quantity + 1)
        break
      }
    }
    this.recalculate()
  },

  onMinusItem: function (e) {
    var dishId = e.currentTarget.dataset.dishid
    var items = this.data.cartItems
    for (var i = 0; i < items.length; i++) {
      if (items[i].dishId === dishId) {
        cart.updateQuantity(dishId, items[i].quantity - 1)
        break
      }
    }
    this.recalculate()
  },

  onTogglePack: function (e) {
    var dishId = e.currentTarget.dataset.dishid
    cart.togglePack(dishId)
    this.recalculate()
  },

  onRemarkInput: function (e) {
    var dishId = e.currentTarget.dataset.dishid
    var remark = e.detail.value
    cart.updateRemark(dishId, remark)
  },

  onClearCart: function () {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要清空购物车吗？',
      confirmText: '清空',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          cart.clearCart()
          that.setData({ unavailableItems: [] })
          that.recalculate()
        }
      }
    })
  },

  // =================== Dine Type ===================

  onDineTypeChange: function (e) {
    var type = e.currentTarget.dataset.type
    this.setData({ dineType: type })
    this.recalculate()
  },

  onTableNoInput: function (e) {
    this.setData({ tableNo: e.detail.value })
  },

  // =================== Address ===================

  onSelectAddress: function () {
    var that = this
    var userInfo = app.globalData.userInfo
    var addresses = (userInfo && userInfo.addresses) || []

    // Refresh addresses in case they were edited on the address page
    this.setData({ addresses: addresses })

    if (addresses.length === 0) {
      wx.navigateTo({ url: '/pages/address/address?mode=select' })
      return
    }

    var nameList = []
    for (var i = 0; i < addresses.length; i++) {
      nameList.push(addresses[i].name + ' - ' + addresses[i].address)
    }
    nameList.push('+ 新增地址')

    wx.showActionSheet({
      itemList: nameList,
      success: function (res) {
        if (res.tapIndex === nameList.length - 1) {
          wx.navigateTo({ url: '/pages/address/address?mode=select' })
        } else {
          that.setData({ address: addresses[res.tapIndex] })
        }
      }
    })
  },

  // =================== Note ===================

  onNoteInput: function (e) {
    this.setData({ note: e.detail.value })
  },

  onSelectNote: function (e) {
    var note = e.currentTarget.dataset.note
    this.setData({ note: note })
  },

  // =================== Points ===================

  onTogglePoints: function () {
    var usePoints = !this.data.usePoints

    if (usePoints) {
      var balance = this.data.pointsBalance
      var maxPoints = Math.min(balance, Math.floor(this.data.subtotal * 100))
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

    this.recalculate()
  },

  // =================== Recalculate ===================

  recalculate: function () {
    var summary = cart.getCartSummary()
    var dineType = this.data.dineType
    var deliveryFee = dineType === 'takeout' ? 5 : 0

    var packFee = summary.packFee
    if (dineType === 'takeout') {
      packFee = 0
      for (var i = 0; i < summary.items.length; i++) {
        packFee += 0.5 * summary.items[i].quantity
      }
      packFee = Math.round(packFee * 100) / 100
    }

    var total = summary.subtotal + packFee + deliveryFee - this.data.pointsDiscount
    total = Math.round(total * 100) / 100
    if (total < 0) total = 0

    this.setData({
      cartItems: summary.items,
      subtotal: summary.subtotal,
      packFee: packFee,
      deliveryFee: deliveryFee,
      totalAmount: total
    })
  },

  // =================== Stock Check ===================

  checkAvailability: function () {
    var storeId = app.globalData.currentStoreId
    var items = this.data.cartItems
    var unavailable = []

    try {
      var mockMenu = require('../../mock/menu')
      var dishes = (mockMenu && mockMenu.dishes) || []
      var storedDishes = wx.getStorageSync('dishes') || []

      // Build dish map
      var dishMap = {}
      for (var m = 0; m < dishes.length; m++) {
        dishMap[dishes[m].id] = dishes[m]
      }
      for (var s = 0; s < storedDishes.length; s++) {
        dishMap[storedDishes[s].id] = storedDishes[s]
      }

      for (var i = 0; i < items.length; i++) {
        var dish = dishMap[items[i].dishId]
        if (!dish) {
          unavailable.push({ name: items[i].name, reason: '菜品不存在' })
          continue
        }

        var storeMenu = dish.storeMenus && dish.storeMenus[storeId]
        if (!storeMenu) {
          unavailable.push({ name: items[i].name, reason: '本门店不供应' })
          continue
        }
        if (!storeMenu.available) {
          unavailable.push({ name: items[i].name, reason: '已下架' })
          continue
        }

        // Check stock (daily supply limit)
        if (storeMenu.stock != null && storeMenu.stock !== '' && parseInt(storeMenu.stock) > 0) {
          if (items[i].quantity > parseInt(storeMenu.stock)) {
            unavailable.push({
              name: items[i].name,
              reason: '库存不足（剩余' + storeMenu.stock + '份，需要' + items[i].quantity + '份）',
              dishId: items[i].dishId,
              availableStock: parseInt(storeMenu.stock)
            })
          }
        }
      }
    } catch (e) {
      console.error('checkAvailability error:', e)
    }

    this.setData({ unavailableItems: unavailable })
    return unavailable
  },

  onRemoveUnavailable: function () {
    var unavailable = this.data.unavailableItems
    for (var i = 0; i < unavailable.length; i++) {
      if (unavailable[i].dishId) {
        cart.removeItem(unavailable[i].dishId)
      }
    }
    this.setData({ unavailableItems: [] })
    this.recalculate()
  },

  // =================== Submit Order ===================

  onSubmit: function () {
    var that = this
    var items = this.data.cartItems

    if (!items || items.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' })
      return
    }

    // Login check
    var userInfo = app.globalData.userInfo
    if (!userInfo) {
      wx.showModal({
        title: '请先登录',
        content: '结算前需要登录账号，是否前往登录？',
        confirmText: '去登录',
        confirmColor: '#E64340',
        success: function (res) {
          if (res.confirm) {
            wx.switchTab({ url: '/pages/profile/profile' })
          }
        }
      })
      return
    }

    // Table no is optional for dine-in (not required)

    // Address check for takeout
    if (this.data.dineType === 'takeout' && !this.data.address) {
      wx.showToast({ title: '请选择收货地址', icon: 'none' })
      return
    }

    // Stock check
    var unavailable = this.checkAvailability()
    if (unavailable.length > 0) {
      var messages = []
      for (var i = 0; i < unavailable.length; i++) {
        messages.push(unavailable[i].name + '：' + unavailable[i].reason)
      }
      wx.showModal({
        title: '以下菜品无法购买',
        content: messages.join('\n') + '\n\n请调整购物车后再下单。',
        confirmText: '我知道了',
        showCancel: false,
        confirmColor: '#E64340'
      })
      return
    }

    // Save note to history
    var noteContent = this.data.note.trim()
    if (noteContent) {
      this._saveNoteToHistory(noteContent)
    }

    // Build order
    var orderId = util.generateId()
    var orderNo = util.generateOrderNo()
    var userId = userInfo.id || ''
    var now = util.formatTime(new Date())
    var dineType = this.data.dineType

    var order = {
      id: orderId,
      orderNo: orderNo,
      userId: userId,
      storeId: app.globalData.currentStoreId || '',
      storeName: '',
      type: dineType,
      tableNo: dineType === 'dine_in' ? this.data.tableNo : null,
      address: dineType === 'takeout' ? this.data.address : null,
      items: items.map(function (item) {
        return {
          dishId: item.dishId,
          name: item.name,
          thumbnail: item.thumbnail,
          price: item.price,
          energy: item.energy || 0,
          quantity: item.quantity,
          isPack: dineType === 'takeout' ? true : item.isPack,
          remark: item.remark || ''
        }
      }),
      subtotal: this.data.subtotal,
      packFee: this.data.packFee,
      deliveryFee: this.data.deliveryFee,
      pointsUsed: this.data.pointsToUse,
      pointsDiscount: this.data.pointsDiscount,
      totalAmount: this.data.totalAmount,
      status: 'unpaid',
      payStatus: 'unpaid',
      paymentMethod: 'wechat',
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

    // Deduct stock for each item
    that._deductStock(items, order.storeId)

    // Save order and process payment
    api.saveOrder(order).then(function () {
      if (that.data.pointsToUse > 0 && userId) {
        return api.usePoints(userId, that.data.pointsToUse, orderId)
      }
    }).then(function () {
      // Simulate payment
      wx.showModal({
        title: '确认支付',
        content: '微信支付 ¥' + order.totalAmount,
        confirmText: '确认支付',
        cancelText: '暂不支付',
        success: function (res) {
          if (res.confirm) {
            that._processPayment(order, userId)
          } else {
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
    })
  },

  _processPayment: function (order, userId) {
    var orderId = order.id
    var storedOrders = wx.getStorageSync('orders') || []
    for (var i = 0; i < storedOrders.length; i++) {
      if (storedOrders[i].id === orderId) {
        storedOrders[i].payStatus = 'paid'
        storedOrders[i].status = 'pending'
        storedOrders[i].wechatPaid = order.totalAmount
        storedOrders[i].payTime = util.formatTime(new Date())
        break
      }
    }
    wx.setStorageSync('orders', storedOrders)

    // Earn points
    var earnPoints = Math.floor(order.totalAmount)
    var chain = Promise.resolve()
    if (earnPoints > 0 && userId) {
      chain = api.addPoints(userId, earnPoints, orderId, '订单消费获得积分')
    }

    chain.then(function () {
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

  _deductStock: function (items, storeId) {
    try {
      var storedDishes = wx.getStorageSync('dishes') || []
      var mockMenu = require('../../mock/menu')
      var mockDishes = (mockMenu && mockMenu.dishes) || []

      // Build a map from stored + mock
      var dishMap = {}
      for (var m = 0; m < mockDishes.length; m++) {
        dishMap[mockDishes[m].id] = JSON.parse(JSON.stringify(mockDishes[m]))
      }
      for (var s = 0; s < storedDishes.length; s++) {
        dishMap[storedDishes[s].id] = storedDishes[s]
      }

      for (var i = 0; i < items.length; i++) {
        var dish = dishMap[items[i].dishId]
        if (!dish || !dish.storeMenus || !dish.storeMenus[storeId]) continue

        var sm = dish.storeMenus[storeId]
        if (sm.stock != null && sm.stock !== '' && parseInt(sm.stock) > 0) {
          sm.stock = parseInt(sm.stock) - items[i].quantity
          if (sm.stock < 0) sm.stock = 0
        }
      }

      // Save all modified dishes back to storage
      var result = []
      for (var key in dishMap) {
        if (dishMap.hasOwnProperty(key)) {
          result.push(dishMap[key])
        }
      }
      wx.setStorageSync('dishes', result)
    } catch (e) {
      console.error('_deductStock error:', e)
    }
  },

  _saveNoteToHistory: function (note) {
    var userInfo = app.globalData.userInfo
    var userId = userInfo ? userInfo.id : 'anonymous'
    var noteKey = 'noteHistory_' + userId
    var history = wx.getStorageSync(noteKey) || []

    var idx = history.indexOf(note)
    if (idx > -1) history.splice(idx, 1)
    history.unshift(note)
    if (history.length > 5) history = history.slice(0, 5)

    wx.setStorageSync(noteKey, history)
    this.setData({ noteHistory: history })
  },

  onGoMenu: function () {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
