var app = getApp()
var cart = require('../../utils/cart')
var stats = require('../../utils/stats')
var util = require('../../utils/util')

// Mock data imports (replace with real API calls in production)
var mockStore = require('../../mock/store')
var mockMenu = require('../../mock/menu')
var mockUser = require('../../mock/user')
var mockOrders = require('../../mock/orders')

// Debounced scroll handler (avoid excessive DOM queries)
var _debouncedScroll = null

Page({
  data: {
    // Store
    stores: [],
    currentStore: null,
    showStorePopup: false,

    // Banners
    banners: [],

    // Categories & Dishes
    categories: [],
    dishes: [],
    filteredDishes: [],
    currentCategoryId: '',
    categoryScrollTop: 0,

    // Search
    searchKeyword: '',

    // Cart
    cartItems: [],
    cartTotal: 0,
    cartCount: 0,

    // Dish detail popup
    showDishDetail: false,
    selectedDish: null,
    selectedDishReviews: [],
    selectedDishQuantity: 0,

    // Favorites
    favorites: [],

    // Scroll anchors
    scrollToCategory: '',

    // Layout
    mainContentHeight: 0
  },

  onLoad: function () {
    this.loadStores()
    this.calculateMainHeight()
  },

  onShow: function () {
    this.refreshCartDisplay()
  },

  /**
   * Calculate the available height for the main content area
   */
  calculateMainHeight: function () {
    try {
      var res = wx.getSystemInfoSync()
      // Store selector (80rpx) + Banner (300rpx) + Search bar (80rpx+padding) + cart-bar (100rpx)
      // Convert rpx to px: 1rpx = screenWidth / 750
      var ratio = res.windowWidth / 750
      var usedHeight = (80 + 300 + 96 + 100) * ratio
      var mainHeight = res.windowHeight - usedHeight
      this.setData({
        mainContentHeight: mainHeight
      })
    } catch (e) {
      console.error('getSystemInfoSync failed:', e)
    }
  },

  /**
   * Load store list and set current store
   */
  loadStores: function () {
    var stores = mockStore.stores || []
    var currentStoreId = app.globalData.currentStoreId
    var currentStore = null

    if (currentStoreId) {
      for (var i = 0; i < stores.length; i++) {
        if (stores[i].id === currentStoreId) {
          currentStore = stores[i]
          break
        }
      }
    }

    // Default to first open store if no store selected
    if (!currentStore) {
      for (var j = 0; j < stores.length; j++) {
        if (stores[j].status === 'open') {
          currentStore = stores[j]
          break
        }
      }
      if (!currentStore && stores.length > 0) {
        currentStore = stores[0]
      }
    }

    this.setData({
      stores: stores,
      currentStore: currentStore
    })

    if (currentStore) {
      app.globalData.currentStoreId = currentStore.id
      wx.setStorageSync('currentStoreId', currentStore.id)
      this.loadStoreData(currentStore.id)
    }

    this.loadFavorites()
  },

  /**
   * Load all data for a specific store: banners, categories, dishes
   */
  loadStoreData: function (storeId) {
    // Load banners for this store
    var allBanners = mockUser.banners || []
    var storeBanners = []
    for (var i = 0; i < allBanners.length; i++) {
      if (allBanners[i].storeId === storeId && allBanners[i].enabled) {
        storeBanners.push(allBanners[i])
      }
    }
    storeBanners.sort(function (a, b) {
      return a.sort - b.sort
    })

    // Load categories
    var categories = mockMenu.categories || []
    categories.sort(function (a, b) {
      return a.sort - b.sort
    })

    // Load dishes available at this store with price and hot tags
    var allDishes = mockMenu.dishes || []
    var allOrders = mockOrders.orders || []
    var dishes = []

    // Pre-compute sales counts per dish to avoid O(dishes * orders * 3)
    var salesMap = {}
    var todayStart = stats.getPeriodStart ? stats.getPeriodStart('today') : 0
    var weekStart = stats.getPeriodStart ? stats.getPeriodStart('week') : 0
    var monthStart = stats.getPeriodStart ? stats.getPeriodStart('month') : 0
    for (var oi = 0; oi < allOrders.length; oi++) {
      var orderItems = allOrders[oi].items || []
      var oTime = new Date(allOrders[oi].createTime).getTime()
      for (var oj = 0; oj < orderItems.length; oj++) {
        var dId = orderItems[oj].dishId
        var qty = orderItems[oj].quantity || 1
        if (!salesMap[dId]) salesMap[dId] = { today: 0, week: 0, month: 0 }
        if (oTime >= todayStart) salesMap[dId].today += qty
        if (oTime >= weekStart) salesMap[dId].week += qty
        if (oTime >= monthStart) salesMap[dId].month += qty
      }
    }

    // Build category count map in single pass
    var categoryCountMap = {}

    // Also merge with stored dishes (admin changes)
    var storedDishes = wx.getStorageSync('dishes') || []
    var dishMap = {}
    for (var dm = 0; dm < allDishes.length; dm++) {
      dishMap[allDishes[dm].id] = allDishes[dm]
    }
    for (var ds = 0; ds < storedDishes.length; ds++) {
      dishMap[storedDishes[ds].id] = storedDishes[ds]
    }
    var mergedDishes = []
    for (var dk in dishMap) {
      if (dishMap.hasOwnProperty(dk)) mergedDishes.push(dishMap[dk])
    }

    for (var d = 0; d < mergedDishes.length; d++) {
      var dish = mergedDishes[d]
      var storeMenu = dish.storeMenus ? dish.storeMenus[storeId] : null

      if (storeMenu && storeMenu.available) {
        // Check stock: undefined/null/''/negative => unlimited, 0 => sold out
        var stock = storeMenu.stock
        var soldOut = (stock != null && stock !== '' && parseInt(stock) <= 0)

        // Look up pre-computed sales for hot tag
        var sales = salesMap[dish.id] || { today: 0, week: 0, month: 0 }
        var hotTag = null
        var hotColor = null
        if (soldOut) { hotTag = '已售罄'; hotColor = 'gray' }
        else if (sales.today >= 20) { hotTag = '今日爆款'; hotColor = 'red' }
        else if (sales.week >= 100) { hotTag = '本周热销'; hotColor = 'orange' }
        else if (sales.month >= 300) { hotTag = '月度人气'; hotColor = 'gold' }

        var quantity = cart.getItemQuantity(dish.id)

        dishes.push({
          id: dish.id,
          categoryId: dish.categoryId,
          name: dish.name,
          description: dish.description,
          ingredients: dish.ingredients || [],
          allergens: dish.allergens || [],
          images: dish.images || [],
          thumbnail: dish.thumbnail || '',
          price: storeMenu.price,
          stock: stock,
          soldOut: soldOut,
          tags: dish.tags || [],
          salesCount: dish.salesCount || {},
          hotTag: hotTag,
          hotColor: hotColor,
          quantity: quantity
        })

        // Count per category
        var catId = dish.categoryId
        categoryCountMap[catId] = (categoryCountMap[catId] || 0) + 1
      }
    }

    // Build categories with count using pre-computed map
    var categoriesWithCount = []
    for (var c = 0; c < categories.length; c++) {
      var cat = categories[c]
      var count = categoryCountMap[cat.id] || 0
      if (count > 0) {
        categoriesWithCount.push({
          id: cat.id,
          name: cat.name,
          sort: cat.sort,
          count: count
        })
      }
    }

    var firstCategoryId = categoriesWithCount.length > 0 ? categoriesWithCount[0].id : ''

    this.setData({
      banners: storeBanners,
      categories: categoriesWithCount,
      dishes: dishes,
      filteredDishes: dishes,
      currentCategoryId: firstCategoryId,
      searchKeyword: '',
      scrollToCategory: ''
    })
  },

  /**
   * Load user favorites
   */
  loadFavorites: function () {
    var userInfo = app.globalData.userInfo
    if (userInfo && userInfo.id) {
      var users = mockUser.users || []
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === userInfo.id) {
          this.setData({
            favorites: users[i].favorites || []
          })
          return
        }
      }
    }

    // Default: load first user's favorites for demo
    var users = mockUser.users || []
    if (users.length > 0) {
      this.setData({
        favorites: users[0].favorites || []
      })
    }
  },

  // ===== Store Selection =====

  /**
   * Show store selection popup
   */
  onStoreSelect: function () {
    this.setData({
      showStorePopup: true
    })
  },

  /**
   * Close store popup
   */
  onCloseStorePopup: function () {
    this.setData({
      showStorePopup: false
    })
  },

  /**
   * Pick a store from the popup list
   */
  onStorePick: function (e) {
    var storeId = e.currentTarget.dataset.id
    var that = this

    // If same store, just close popup
    if (this.data.currentStore && this.data.currentStore.id === storeId) {
      this.setData({ showStorePopup: false })
      return
    }

    // Check if cart has items - confirm before switching
    var cartItems = cart.getCart()
    if (cartItems.length > 0) {
      wx.showModal({
        title: '切换门店',
        content: '切换门店将清空当前购物车，是否继续？',
        confirmText: '确定切换',
        confirmColor: '#E64340',
        success: function (res) {
          if (res.confirm) {
            cart.clearCart()
            that.switchStore(storeId)
          }
        }
      })
    } else {
      this.switchStore(storeId)
    }
  },

  /**
   * Perform store switch
   */
  switchStore: function (storeId) {
    var newStore = null
    var stores = this.data.stores
    for (var i = 0; i < stores.length; i++) {
      if (stores[i].id === storeId) {
        newStore = stores[i]
        break
      }
    }

    if (!newStore) return

    app.globalData.currentStoreId = storeId
    wx.setStorageSync('currentStoreId', storeId)

    this.setData({
      currentStore: newStore,
      showStorePopup: false
    })

    this.loadStoreData(storeId)
    this.refreshCartDisplay()
  },

  // ===== Search =====

  /**
   * Handle search input
   */
  onSearchInput: function (e) {
    var keyword = e.detail.value.trim()
    this.setData({ searchKeyword: keyword })
    this.filterDishes(keyword)
  },

  /**
   * Clear search
   */
  onClearSearch: function () {
    this.setData({
      searchKeyword: '',
      filteredDishes: this.data.dishes
    })
  },

  /**
   * Filter dishes by keyword (matches name or description)
   */
  filterDishes: function (keyword) {
    if (!keyword) {
      this.setData({ filteredDishes: this.data.dishes })
      return
    }

    var kw = keyword.toLowerCase()
    var filtered = []
    var dishes = this.data.dishes

    for (var i = 0; i < dishes.length; i++) {
      var dish = dishes[i]
      var nameMatch = dish.name.toLowerCase().indexOf(kw) > -1
      var descMatch = dish.description.toLowerCase().indexOf(kw) > -1
      var tagMatch = false
      for (var t = 0; t < dish.tags.length; t++) {
        if (dish.tags[t].toLowerCase().indexOf(kw) > -1) {
          tagMatch = true
          break
        }
      }
      if (nameMatch || descMatch || tagMatch) {
        filtered.push(dish)
      }
    }

    this.setData({ filteredDishes: filtered })
  },

  // ===== Category Navigation =====

  /**
   * Tap on a category in the sidebar
   */
  onCategoryTap: function (e) {
    var categoryId = e.currentTarget.dataset.id
    this.setData({
      currentCategoryId: categoryId,
      scrollToCategory: 'cat-section-' + categoryId
    })
  },

  /**
   * Detect which category section is visible during dish list scroll
   * Debounced to avoid excessive DOM queries on every scroll event
   */
  onDishScroll: function () {
    var that = this
    if (_debouncedScroll) clearTimeout(_debouncedScroll)
    _debouncedScroll = setTimeout(function () {
      that._doScrollCheck()
    }, 80)
  },

  _doScrollCheck: function () {
    var that = this
    var categories = this.data.categories

    if (!categories.length) return

    wx.createSelectorQuery().in(this).selectAll('.category-section').boundingClientRect(function (rects) {
      if (!rects || !rects.length) return

      var currentId = categories[0].id
      for (var i = 0; i < rects.length; i++) {
        if (rects[i].top <= 20) {
          currentId = rects[i].dataset.catid || categories[i].id
        }
      }

      if (currentId !== that.data.currentCategoryId) {
        that.setData({
          currentCategoryId: currentId
        })
      }
    }).exec()
  },

  // ===== Cart Operations =====

  /**
   * Add dish to cart
   */
  onAddToCart: function (e) {
    var dishId = e.currentTarget.dataset.id
    var dish = this.findDishById(dishId)
    if (!dish) return

    if (dish.soldOut) {
      wx.showToast({ title: '该菜品已售罄', icon: 'none' })
      return
    }

    var storeId = this.data.currentStore ? this.data.currentStore.id : ''
    cart.addItem(dish, storeId)
    this.refreshCartDisplay()
    this.updateDishQuantities()

    wx.vibrateShort({ type: 'light' })
  },

  /**
   * Minus dish from cart
   */
  onMinusFromCart: function (e) {
    var dishId = e.currentTarget.dataset.id
    var currentQty = cart.getItemQuantity(dishId)

    if (currentQty > 0) {
      cart.updateQuantity(dishId, currentQty - 1)
      this.refreshCartDisplay()
      this.updateDishQuantities()
    }
  },

  /**
   * Cart-bar event: add
   */
  onCartAdd: function (e) {
    var dishId = e.detail.dishId
    var dish = this.findDishById(dishId)
    if (!dish) return

    var storeId = this.data.currentStore ? this.data.currentStore.id : ''
    cart.addItem(dish, storeId)
    this.refreshCartDisplay()
    this.updateDishQuantities()
  },

  /**
   * Cart-bar event: minus
   */
  onCartMinus: function (e) {
    var dishId = e.detail.dishId
    var currentQty = cart.getItemQuantity(dishId)
    if (currentQty > 0) {
      cart.updateQuantity(dishId, currentQty - 1)
      this.refreshCartDisplay()
      this.updateDishQuantities()
    }
  },

  /**
   * Cart-bar event: clear
   */
  onCartClear: function () {
    var that = this
    wx.showModal({
      title: '清空购物车',
      content: '确定要清空购物车中所有商品吗？',
      confirmText: '清空',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          cart.clearCart()
          that.refreshCartDisplay()
          that.updateDishQuantities()
        }
      }
    })
  },

  /**
   * Refresh cart display data from globalData
   */
  refreshCartDisplay: function () {
    app.updateCartSummary()

    this.setData({
      cartItems: app.globalData.cartItems || [],
      cartTotal: app.globalData.cartTotal || 0,
      cartCount: app.globalData.cartCount || 0
    })
  },

  /**
   * Update quantity display on all dish items
   */
  updateDishQuantities: function () {
    var dishes = this.data.dishes
    var filteredDishes = this.data.filteredDishes
    var updated = false

    for (var i = 0; i < dishes.length; i++) {
      var qty = cart.getItemQuantity(dishes[i].id)
      if (dishes[i].quantity !== qty) {
        dishes[i].quantity = qty
        updated = true
      }
    }

    if (updated) {
      // Also update filteredDishes quantities
      for (var j = 0; j < filteredDishes.length; j++) {
        filteredDishes[j].quantity = cart.getItemQuantity(filteredDishes[j].id)
      }

      this.setData({
        dishes: dishes,
        filteredDishes: filteredDishes
      })
    }

    // Update selected dish quantity if detail popup is open
    if (this.data.showDishDetail && this.data.selectedDish) {
      this.setData({
        selectedDishQuantity: cart.getItemQuantity(this.data.selectedDish.id)
      })
    }
  },

  // ===== Dish Detail =====

  /**
   * Show dish detail popup
   */
  onDishDetail: function (e) {
    var dishId = e.currentTarget.dataset.id
    var dish = this.findDishById(dishId)
    if (!dish) return

    // Load reviews for this dish
    var allReviews = mockMenu.reviews || []
    var dishReviews = []
    for (var i = 0; i < allReviews.length; i++) {
      if (allReviews[i].dishId === dishId && allReviews[i].visible) {
        dishReviews.push(allReviews[i])
      }
    }
    // Sort reviews by date descending
    dishReviews.sort(function (a, b) {
      return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
    })

    var quantity = cart.getItemQuantity(dishId)

    this.setData({
      selectedDish: dish,
      selectedDishReviews: dishReviews.slice(0, 3),
      selectedDishQuantity: quantity,
      showDishDetail: true
    })
  },

  /**
   * Close dish detail popup
   */
  closeDishDetail: function () {
    this.setData({
      showDishDetail: false,
      selectedDish: null,
      selectedDishReviews: []
    })
  },

  /**
   * Prevent touch events from propagating through popup mask
   */
  preventBubble: function () {
    // Do nothing - prevent tap from closing popup
  },

  /**
   * Add to cart from detail popup
   */
  onDetailAddToCart: function () {
    var dish = this.data.selectedDish
    if (!dish) return

    if (dish.soldOut) {
      wx.showToast({ title: '该菜品已售罄', icon: 'none' })
      return
    }

    var storeId = this.data.currentStore ? this.data.currentStore.id : ''
    cart.addItem(dish, storeId)
    this.refreshCartDisplay()
    this.updateDishQuantities()

    wx.vibrateShort({ type: 'light' })
  },

  /**
   * Minus from cart in detail popup
   */
  onDetailMinusFromCart: function () {
    var dish = this.data.selectedDish
    if (!dish) return

    var currentQty = cart.getItemQuantity(dish.id)
    if (currentQty > 0) {
      cart.updateQuantity(dish.id, currentQty - 1)
      this.refreshCartDisplay()
      this.updateDishQuantities()
    }
  },

  // ===== Favorites =====

  /**
   * Toggle favorite status for a dish
   */
  onFavoriteTap: function (e) {
    var dishId = e.currentTarget.dataset.id
    var favorites = this.data.favorites.slice()
    var index = favorites.indexOf(dishId)

    if (index > -1) {
      favorites.splice(index, 1)
      wx.showToast({ title: '已取消收藏', icon: 'none' })
    } else {
      favorites.push(dishId)
      wx.showToast({ title: '已收藏', icon: 'none' })
    }

    this.setData({ favorites: favorites })

    // Persist to storage (in production, call API instead)
    wx.setStorageSync('favorites', favorites)
  },

  // ===== Helpers =====

  /**
   * Find a dish by its ID from the current dishes list
   */
  findDishById: function (dishId) {
    var dishes = this.data.dishes
    for (var i = 0; i < dishes.length; i++) {
      if (dishes[i].id === dishId) {
        return dishes[i]
      }
    }
    return null
  },

  /**
   * Check if a dish is in the favorites list
   */
  isFavorite: function (dishId) {
    return this.data.favorites.indexOf(dishId) > -1
  },

  /**
   * Generate star rating display text
   */
  getStars: function (rating) {
    var full = Math.floor(rating)
    var result = ''
    for (var i = 0; i < 5; i++) {
      result += i < full ? '\u2605' : '\u2606'
    }
    return result
  },

  /**
   * Pull down refresh
   */
  onPullDownRefresh: function () {
    var that = this
    if (this.data.currentStore) {
      this.loadStoreData(this.data.currentStore.id)
    }
    this.refreshCartDisplay()
    wx.stopPullDownRefresh()
  },

  /**
   * Banner image tap
   */
  onBannerTap: function (e) {
    var bannerId = e.currentTarget.dataset.id
    // In production: navigate to promotion page or dish detail
    console.log('Banner tapped:', bannerId)
  }
})
