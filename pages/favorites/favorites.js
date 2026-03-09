var api = require('../../utils/api')
var cart = require('../../utils/cart')
var mockMenu = require('../../mock/menu')

Page({
  data: {
    favorites: [],
    dishes: []
  },

  onShow: function () {
    this.loadFavorites()
  },

  loadFavorites: function () {
    var userInfo = api.getUserInfo()
    var favoriteIds = []
    if (userInfo && userInfo.favorites) {
      favoriteIds = userInfo.favorites
    }

    var allDishes = mockMenu.dishes || []
    var app = getApp()
    var storeId = app.globalData.currentStoreId || 'store_001'

    var dishes = []
    for (var i = 0; i < favoriteIds.length; i++) {
      var favId = favoriteIds[i]
      for (var j = 0; j < allDishes.length; j++) {
        if (allDishes[j].id === favId) {
          var dish = JSON.parse(JSON.stringify(allDishes[j]))
          var storeMenu = dish.storeMenus && dish.storeMenus[storeId]
          if (storeMenu) {
            dish.price = storeMenu.price
            dish.available = storeMenu.available
          } else {
            dish.price = 0
            dish.available = false
          }
          dish.salesCount = dish.salesCount ? (dish.salesCount.month || 0) : 0
          dish.cartQuantity = cart.getItemQuantity(dish.id)
          dishes.push(dish)
          break
        }
      }
    }

    this.setData({
      favorites: favoriteIds,
      dishes: dishes
    })
  },

  onAddToCart: function (e) {
    var dish = e.detail.dish
    if (!dish || !dish.available) {
      wx.showToast({ title: '该菜品已下架', icon: 'none' })
      return
    }
    var app = getApp()
    var storeId = app.globalData.currentStoreId || 'store_001'
    cart.addItem(dish, storeId)
    this.refreshCartQuantities()
    wx.showToast({ title: '已加入购物车', icon: 'success' })
  },

  onMinusFromCart: function (e) {
    var dish = e.detail.dish
    var qty = cart.getItemQuantity(dish.id)
    cart.updateQuantity(dish.id, qty - 1)
    this.refreshCartQuantities()
  },

  refreshCartQuantities: function () {
    var dishes = this.data.dishes
    for (var i = 0; i < dishes.length; i++) {
      dishes[i].cartQuantity = cart.getItemQuantity(dishes[i].id)
    }
    this.setData({ dishes: dishes })
  },

  onRemoveFavorite: function (e) {
    var dish = e.detail.dish
    var userInfo = api.getUserInfo()
    if (userInfo && userInfo.favorites) {
      var index = userInfo.favorites.indexOf(dish.id)
      if (index > -1) {
        userInfo.favorites.splice(index, 1)
        api.saveUserInfo(userInfo)
        var app = getApp()
        app.globalData.userInfo = userInfo
      }
    }
    this.loadFavorites()
    wx.showToast({ title: '已取消收藏', icon: 'success' })
  },

  onDishDetail: function (e) {
    // 可扩展：跳转菜品详情页
  },

  goToMenu: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
