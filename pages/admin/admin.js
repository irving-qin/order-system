var auth = require('../../utils/auth')
var api = require('../../utils/api')

Page({
  data: {
    role: '',
    birthdayUsers: [],
    showBirthdayAlert: false,
    menuItems: [],
    pendingOrderCount: 0,
    unreadMessageCount: 0
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    this.loadDashboard()
  },

  onShow: function () {
    if (auth.isStaff() || auth.isOwner()) {
      this.loadStats()
    }
  },

  /**
   * Load dashboard data: role, menu items, birthday users, stats
   */
  loadDashboard: function () {
    var role = auth.getRole()
    var isOwner = auth.isOwner()
    var canManageMenu = auth.hasPermission('canManageMenu')

    // Build menu items based on role and permissions
    var menuItems = [
      { icon: 'orders', label: '订单管理', url: '/pages/admin-orders/admin-orders' },
      { icon: 'reviews', label: '评论管理', url: '/pages/admin-reviews/admin-reviews' },
      { icon: 'messages', label: '消息中心', url: '/pages/admin-messages/admin-messages' }
    ]

    if (canManageMenu) {
      menuItems.push({ icon: 'menu', label: '菜品管理', url: '/pages/admin-menu/admin-menu' })
    }

    menuItems.push({ icon: 'banners', label: '轮播图管理', url: '/pages/admin-banners/admin-banners' })
    menuItems.push({ icon: 'agreement', label: '协议管理', url: '/pages/admin-agreement/admin-agreement' })

    if (isOwner) {
      menuItems.push({ icon: 'users', label: '账户管理', url: '/pages/admin-users/admin-users' })
      menuItems.push({ icon: 'permissions', label: '权限管理', url: '/pages/admin-permissions/admin-permissions' })
      menuItems.push({ icon: 'stores', label: '门店管理', url: '/pages/admin-stores/admin-stores' })
    }

    this.setData({
      role: role,
      menuItems: menuItems
    })

    // Load birthday users
    var that = this
    api.getTodayBirthdayUsers().then(function (users) {
      if (users && users.length > 0) {
        that.setData({
          birthdayUsers: users,
          showBirthdayAlert: true
        })
      }
    })

    this.loadStats()
  },

  /**
   * Load today's stats: pending orders, unread messages
   */
  loadStats: function () {
    var that = this

    // Load all orders and count pending
    var mockOrders = []
    try {
      var mockModule = require('../../mock/orders')
      mockOrders = (mockModule && mockModule.orders) || []
    } catch (e) {
      mockOrders = []
    }
    var storedOrders = wx.getStorageSync('orders') || []
    var allOrders = mockOrders.concat(storedOrders)
    var pendingCount = 0
    for (var i = 0; i < allOrders.length; i++) {
      if (allOrders[i].status === 'pending' || allOrders[i].status === 'accepted') {
        pendingCount++
      }
    }

    // Load feedbacks and count unread
    api.getFeedbacks('').then(function (feedbacks) {
      var unreadCount = 0
      for (var j = 0; j < feedbacks.length; j++) {
        if (feedbacks[j].status === 'submitted' || feedbacks[j].status === 'pending') {
          unreadCount++
        }
      }
      that.setData({
        pendingOrderCount: pendingCount,
        unreadMessageCount: unreadCount
      })
    })
  },

  /**
   * Navigate to management sub-page
   */
  navigateTo: function (e) {
    var url = e.currentTarget.dataset.url
    if (url) {
      wx.navigateTo({ url: url })
    }
  },

  /**
   * Dismiss birthday alert popup
   */
  onBirthdayDismiss: function () {
    this.setData({
      showBirthdayAlert: false
    })
  },

  /**
   * Apply discount for a birthday user
   */
  onBirthdayDiscount: function (e) {
    var userId = e.currentTarget.dataset.userid
    var userName = e.currentTarget.dataset.username

    wx.showModal({
      title: '生日优惠',
      content: '请输入给 ' + userName + ' 的优惠金额（元）',
      editable: true,
      placeholderText: '例如：10',
      confirmText: '确认',
      cancelText: '取消',
      success: function (res) {
        if (res.confirm && res.content) {
          var amount = parseFloat(res.content)
          if (isNaN(amount) || amount <= 0) {
            wx.showToast({ title: '请输入有效金额', icon: 'none' })
            return
          }
          // Store discount record
          var discounts = wx.getStorageSync('birthdayDiscounts') || []
          discounts.push({
            userId: userId,
            userName: userName,
            amount: amount,
            date: new Date().toISOString()
          })
          wx.setStorageSync('birthdayDiscounts', discounts)

          wx.showToast({
            title: '已为' + userName + '设置' + amount + '元优惠',
            icon: 'none',
            duration: 2000
          })
        }
      }
    })
  },

  /**
   * Get icon text for menu item
   */
  getIconText: function (icon) {
    var iconMap = {
      orders: '单',
      reviews: '评',
      messages: '消',
      menu: '菜',
      banners: '图',
      users: '户',
      permissions: '权',
      stores: '店'
    }
    return iconMap[icon] || icon.charAt(0)
  }
})
