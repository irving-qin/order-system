var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    reviews: [],
    filteredReviews: [],
    filterDish: '',
    filterRating: 0,
    dishes: [],
    dishNames: [],
    dishPickerIndex: 0,
    ratingOptions: ['全部评分', '1星', '2星', '3星', '4星', '5星'],
    ratingPickerIndex: 0
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    this.loadData()
  },

  /**
   * Load all reviews and dish names for filter
   */
  loadData: function () {
    var that = this

    // Load all reviews from mock data and storage
    var mockMenu = null
    try {
      mockMenu = require('../../mock/menu')
    } catch (e) {}
    var mockReviews = (mockMenu && mockMenu.reviews) || []
    var storedReviews = wx.getStorageSync('reviews') || []
    var allReviews = mockReviews.concat(storedReviews)

    // Sort by createTime descending
    allReviews.sort(function (a, b) {
      return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
    })

    // Add display time to each review
    for (var i = 0; i < allReviews.length; i++) {
      allReviews[i].displayTime = util.formatTime(allReviews[i].createTime)
      allReviews[i].starsArray = that.getStarsArray(allReviews[i].rating)
    }

    // Load dish names for filter
    var dishes = (mockMenu && mockMenu.dishes) || []
    var dishNames = ['全部菜品']
    var dishIdMap = {}
    for (var d = 0; d < dishes.length; d++) {
      dishNames.push(dishes[d].name)
      dishIdMap[dishes[d].id] = dishes[d].name
    }

    // Attach dish name to each review
    for (var j = 0; j < allReviews.length; j++) {
      allReviews[j].dishName = dishIdMap[allReviews[j].dishId] || '未知菜品'
    }

    that.setData({
      reviews: allReviews,
      filteredReviews: allReviews,
      dishes: dishes,
      dishNames: dishNames
    })
  },

  /**
   * Generate stars array for display
   */
  getStarsArray: function (rating) {
    var arr = []
    for (var i = 1; i <= 5; i++) {
      arr.push(i <= rating ? 'active' : 'inactive')
    }
    return arr
  },

  /**
   * Toggle review visibility
   */
  onToggleVisible: function (e) {
    var reviewId = e.currentTarget.dataset.id
    var that = this

    // Find in current reviews
    var reviews = this.data.reviews
    var targetReview = null
    for (var i = 0; i < reviews.length; i++) {
      if (reviews[i].id === reviewId) {
        targetReview = reviews[i]
        break
      }
    }

    if (!targetReview) return

    var newVisible = !targetReview.visible

    // Update in stored reviews
    var storedReviews = wx.getStorageSync('reviews') || []
    var found = false
    for (var j = 0; j < storedReviews.length; j++) {
      if (storedReviews[j].id === reviewId) {
        storedReviews[j].visible = newVisible
        found = true
        break
      }
    }

    if (!found) {
      // Copy from mock and update
      var copy = JSON.parse(JSON.stringify(targetReview))
      copy.visible = newVisible
      storedReviews.push(copy)
    }

    wx.setStorageSync('reviews', storedReviews)

    // Update local state
    var path = 'reviews[' + reviews.indexOf(targetReview) + '].visible'
    var update = {}
    update[path] = newVisible
    that.setData(update)
    that.filterReviews()

    wx.showToast({
      title: newVisible ? '已显示' : '已隐藏',
      icon: 'success'
    })
  },

  /**
   * Dish filter picker change
   */
  onDishFilter: function (e) {
    var index = parseInt(e.detail.value)
    var dishId = ''
    if (index > 0 && this.data.dishes[index - 1]) {
      dishId = this.data.dishes[index - 1].id
    }
    this.setData({
      filterDish: dishId,
      dishPickerIndex: index
    })
    this.filterReviews()
  },

  /**
   * Rating filter picker change
   */
  onRatingFilter: function (e) {
    var index = parseInt(e.detail.value)
    this.setData({
      filterRating: index,
      ratingPickerIndex: index
    })
    this.filterReviews()
  },

  /**
   * Apply filters to review list
   */
  filterReviews: function () {
    var reviews = this.data.reviews
    var filterDish = this.data.filterDish
    var filterRating = this.data.filterRating

    var filtered = []
    for (var i = 0; i < reviews.length; i++) {
      var review = reviews[i]

      // Filter by dish
      if (filterDish && review.dishId !== filterDish) {
        continue
      }

      // Filter by rating
      if (filterRating > 0 && review.rating !== filterRating) {
        continue
      }

      filtered.push(review)
    }

    this.setData({ filteredReviews: filtered })
  }
})
