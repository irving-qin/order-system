var api = require('../../utils/api')
var stats = require('../../utils/stats')
var mockOrders = require('../../mock/orders')

Page({
  data: {
    monthTotal: 0,
    monthOrders: 0,
    avgPerOrder: 0,
    trend: [],
    topDishes: [],
    categoryBreakdown: [],
    maxTrend: 0,
    maxCategory: 0
  },

  onLoad: function () {
    this.loadSummary()
  },

  loadSummary: function () {
    var userInfo = api.getUserInfo()
    if (!userInfo) {
      return
    }
    var userId = userInfo.id

    // Get orders from storage or mock
    var orders = wx.getStorageSync('orders') || mockOrders.orders || []

    var summary = stats.getSpendSummary(orders, userId)

    // Find max trend value for bar height calculation
    var maxTrend = 0
    for (var i = 0; i < summary.trend.length; i++) {
      if (summary.trend[i].amount > maxTrend) {
        maxTrend = summary.trend[i].amount
      }
    }

    // Calculate bar heights (percentage of max, min 10rpx if has value)
    var trend = summary.trend
    for (var t = 0; t < trend.length; t++) {
      if (maxTrend > 0 && trend[t].amount > 0) {
        trend[t].barHeight = Math.max(Math.round((trend[t].amount / maxTrend) * 300), 20)
      } else {
        trend[t].barHeight = 8
      }
      // Simplify month display
      var parts = trend[t].month.split('-')
      trend[t].monthLabel = parseInt(parts[1]) + '月'
    }

    // Category max
    var maxCategory = 0
    for (var c = 0; c < summary.categoryBreakdown.length; c++) {
      if (summary.categoryBreakdown[c].percent > maxCategory) {
        maxCategory = summary.categoryBreakdown[c].percent
      }
    }

    // Category colors
    var categoryColors = ['#E64340', '#FF8C00', '#DAA520', '#52c41a', '#1890ff', '#722ed1', '#eb2f96']
    for (var ci = 0; ci < summary.categoryBreakdown.length; ci++) {
      summary.categoryBreakdown[ci].color = categoryColors[ci % categoryColors.length]
      summary.categoryBreakdown[ci].barWidth = maxCategory > 0
        ? Math.max(Math.round((summary.categoryBreakdown[ci].percent / maxCategory) * 100), 5)
        : 5
    }

    // Medal colors for top dishes
    var medalColors = ['#E64340', '#FF8C00', '#DAA520']
    for (var d = 0; d < summary.topDishes.length; d++) {
      summary.topDishes[d].rank = d + 1
      summary.topDishes[d].medalColor = d < 3 ? medalColors[d] : '#999'
    }

    this.setData({
      monthTotal: summary.monthTotal,
      monthOrders: summary.monthOrders,
      avgPerOrder: summary.avgPerOrder,
      trend: trend,
      topDishes: summary.topDishes,
      categoryBreakdown: summary.categoryBreakdown,
      maxTrend: maxTrend,
      maxCategory: maxCategory
    })
  }
})
