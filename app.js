var config = require('./utils/config')

App({
  globalData: {
    userInfo: null,
    role: 'guest', // guest | staff | owner
    permissions: {},
    currentStoreId: '',
    cartItems: [],
    cartTotal: 0,
    cartCount: 0,
    useCloud: config.useCloud
  },

  onLaunch: function () {
    // Initialize cloud development if enabled
    if (config.useCloud) {
      if (wx.cloud) {
        wx.cloud.init({
          env: config.cloudEnvId,
          traceUser: true
        })
      } else {
        console.warn('wx.cloud is not available, please use newer WeChat Developer Tools')
      }
    }

    this.loadUserInfo()
    this.loadCart()
    this.loadCurrentStore()
  },

  loadUserInfo: function () {
    var userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
      this.globalData.role = userInfo.role || 'guest'
      this.globalData.permissions = userInfo.permissions || {}
    }
  },

  loadCart: function () {
    var cart = wx.getStorageSync('cartItems')
    if (cart && cart.length) {
      this.globalData.cartItems = cart
      this.updateCartSummary()
    }
  },

  loadCurrentStore: function () {
    var storeId = wx.getStorageSync('currentStoreId')
    if (storeId) {
      this.globalData.currentStoreId = storeId
    }
  },

  updateCartSummary: function () {
    var items = this.globalData.cartItems
    var total = 0
    var count = 0
    for (var i = 0; i < items.length; i++) {
      total += items[i].price * items[i].quantity
      count += items[i].quantity
    }
    this.globalData.cartTotal = Math.round(total * 100) / 100
    this.globalData.cartCount = count
  },

  saveCart: function () {
    wx.setStorageSync('cartItems', this.globalData.cartItems)
    this.updateCartSummary()
  },

  clearCart: function () {
    this.globalData.cartItems = []
    this.globalData.cartTotal = 0
    this.globalData.cartCount = 0
    wx.setStorageSync('cartItems', [])
  }
})
