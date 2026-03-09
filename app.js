App({
  globalData: {
    userInfo: null,
    role: 'guest', // guest | staff | owner
    permissions: {},
    currentStoreId: '',
    cartItems: [],
    cartTotal: 0,
    cartCount: 0
  },

  onLaunch() {
    this.loadUserInfo()
    this.loadCart()
    this.loadCurrentStore()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
      this.globalData.role = userInfo.role || 'guest'
      this.globalData.permissions = userInfo.permissions || {}
    }
  },

  loadCart() {
    const cart = wx.getStorageSync('cartItems')
    if (cart && cart.length) {
      this.globalData.cartItems = cart
      this.updateCartSummary()
    }
  },

  loadCurrentStore() {
    const storeId = wx.getStorageSync('currentStoreId')
    if (storeId) {
      this.globalData.currentStoreId = storeId
    }
  },

  updateCartSummary() {
    const items = this.globalData.cartItems
    let total = 0
    let count = 0
    items.forEach(item => {
      total += item.price * item.quantity
      count += item.quantity
    })
    this.globalData.cartTotal = Math.round(total * 100) / 100
    this.globalData.cartCount = count
  },

  saveCart() {
    wx.setStorageSync('cartItems', this.globalData.cartItems)
    this.updateCartSummary()
  },

  clearCart() {
    this.globalData.cartItems = []
    this.globalData.cartTotal = 0
    this.globalData.cartCount = 0
    wx.setStorageSync('cartItems', [])
  }
})
