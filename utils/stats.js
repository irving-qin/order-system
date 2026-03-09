/**
 * stats.js - Sales statistics module for the restaurant ordering mini program
 *
 * Provides functions for analyzing order data, computing sales counts,
 * hot dish tags, top dishes, and user spend summaries.
 */

/**
 * Get the start-of-period timestamp for filtering orders
 * @param {string} period - 'today' | 'week' | 'month'
 * @returns {number} Timestamp for the start of the period
 */
function getPeriodStart(period) {
  var now = new Date()

  if (period === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  } else if (period === 'week') {
    var day = now.getDay() || 7 // Treat Sunday as 7 for Monday-based week
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1)
    return monday.getTime()
  } else if (period === 'month') {
    return new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  }

  return 0
}

/**
 * Count sales of a specific dish within a time period
 * @param {string} dishId - The dish id to count
 * @param {Array} orders - Array of order objects, each having items[] with dishId and quantity, and createTime
 * @param {string} period - 'today' | 'week' | 'month'
 * @returns {number} Total quantity sold in the period
 */
function getDishSalesCount(dishId, orders, period) {
  if (!orders || !orders.length) {
    return 0
  }

  var periodStart = getPeriodStart(period)
  var count = 0

  for (var i = 0; i < orders.length; i++) {
    var order = orders[i]
    var orderTime = new Date(order.createTime).getTime()

    if (orderTime >= periodStart) {
      var items = order.items || []
      for (var j = 0; j < items.length; j++) {
        if (items[j].dishId === dishId) {
          count += items[j].quantity || 1
        }
      }
    }
  }

  return count
}

/**
 * Get a hot tag for a dish based on sales thresholds
 * Thresholds: today >= 20 -> '今日爆款', week >= 100 -> '本周热销', month >= 300 -> '月度人气'
 * Checks in order of priority: today first, then week, then month
 * @param {string} dishId - The dish id to evaluate
 * @param {Array} orders - Array of order objects
 * @returns {Object} { tag, color, count } or { tag: null, color: null, count: 0 }
 */
function getHotTag(dishId, orders) {
  if (!orders || !orders.length) {
    return { tag: null, color: null, count: 0 }
  }

  // Check today first (highest priority)
  var todayCount = getDishSalesCount(dishId, orders, 'today')
  if (todayCount >= 20) {
    return { tag: '今日爆款', color: 'red', count: todayCount }
  }

  // Check week next
  var weekCount = getDishSalesCount(dishId, orders, 'week')
  if (weekCount >= 100) {
    return { tag: '本周热销', color: 'orange', count: weekCount }
  }

  // Check month last
  var monthCount = getDishSalesCount(dishId, orders, 'month')
  if (monthCount >= 300) {
    return { tag: '月度人气', color: 'gold', count: monthCount }
  }

  return { tag: null, color: null, count: 0 }
}

/**
 * Get the top N best-selling dishes across all orders
 * @param {Array} orders - Array of order objects
 * @param {number} limit - Maximum number of top dishes to return
 * @returns {Array} Array of { dishId, name, count } sorted by count descending
 */
function getTopDishes(orders, limit) {
  if (!orders || !orders.length) {
    return []
  }

  var dishMap = {}

  for (var i = 0; i < orders.length; i++) {
    var items = orders[i].items || []
    for (var j = 0; j < items.length; j++) {
      var item = items[j]
      var key = item.dishId
      if (!dishMap[key]) {
        dishMap[key] = {
          dishId: key,
          name: item.name || '',
          count: 0
        }
      }
      dishMap[key].count += item.quantity || 1
      // Prefer a non-empty name
      if (item.name && !dishMap[key].name) {
        dishMap[key].name = item.name
      }
    }
  }

  var dishes = []
  for (var id in dishMap) {
    if (dishMap.hasOwnProperty(id)) {
      dishes.push(dishMap[id])
    }
  }

  dishes.sort(function (a, b) {
    return b.count - a.count
  })

  return dishes.slice(0, limit || 10)
}

/**
 * Get a spending summary for a specific user
 * @param {Array} orders - Array of all order objects (with userId, totalPrice, createTime, items)
 * @param {string} userId - The user id to summarize
 * @returns {Object} Summary with monthTotal, monthOrders, avgPerOrder, trend, topDishes, categoryBreakdown
 */
function getSpendSummary(orders, userId) {
  var result = {
    monthTotal: 0,
    monthOrders: 0,
    avgPerOrder: 0,
    trend: [],
    topDishes: [],
    categoryBreakdown: []
  }

  if (!orders || !orders.length || !userId) {
    return result
  }

  // Filter to this user's orders
  var userOrders = orders.filter(function (o) {
    return o.userId === userId
  })

  if (!userOrders.length) {
    return result
  }

  // Current month stats
  var now = new Date()
  var monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

  var monthTotal = 0
  var monthOrderCount = 0

  for (var i = 0; i < userOrders.length; i++) {
    var orderTime = new Date(userOrders[i].createTime).getTime()
    if (orderTime >= monthStart) {
      monthTotal += userOrders[i].totalAmount || 0
      monthOrderCount++
    }
  }

  result.monthTotal = Math.round(monthTotal * 100) / 100
  result.monthOrders = monthOrderCount
  result.avgPerOrder = monthOrderCount > 0
    ? Math.round((monthTotal / monthOrderCount) * 100) / 100
    : 0

  // Monthly trend (last 6 months)
  var trendMap = {}
  for (var m = 5; m >= 0; m--) {
    var trendDate = new Date(now.getFullYear(), now.getMonth() - m, 1)
    var monthKey = trendDate.getFullYear() + '-' + padZero(trendDate.getMonth() + 1)
    trendMap[monthKey] = 0
  }

  for (var t = 0; t < userOrders.length; t++) {
    var oDate = new Date(userOrders[t].createTime)
    var oKey = oDate.getFullYear() + '-' + padZero(oDate.getMonth() + 1)
    if (trendMap.hasOwnProperty(oKey)) {
      trendMap[oKey] += userOrders[t].totalAmount || 0
    }
  }

  var trend = []
  for (var tk in trendMap) {
    if (trendMap.hasOwnProperty(tk)) {
      trend.push({
        month: tk,
        amount: Math.round(trendMap[tk] * 100) / 100
      })
    }
  }
  // Sort trend by month ascending
  trend.sort(function (a, b) {
    return a.month < b.month ? -1 : a.month > b.month ? 1 : 0
  })
  result.trend = trend

  // Top dishes for user
  var dishCountMap = {}
  for (var d = 0; d < userOrders.length; d++) {
    var items = userOrders[d].items || []
    for (var di = 0; di < items.length; di++) {
      var dItem = items[di]
      var dKey = dItem.dishId || dItem.name
      if (!dishCountMap[dKey]) {
        dishCountMap[dKey] = { name: dItem.name || '', count: 0 }
      }
      dishCountMap[dKey].count += dItem.quantity || 1
    }
  }

  var topDishes = []
  for (var dk in dishCountMap) {
    if (dishCountMap.hasOwnProperty(dk)) {
      topDishes.push(dishCountMap[dk])
    }
  }
  topDishes.sort(function (a, b) {
    return b.count - a.count
  })
  result.topDishes = topDishes.slice(0, 5)

  // Category breakdown
  var categoryMap = {}
  var totalAmount = 0
  for (var c = 0; c < userOrders.length; c++) {
    var cItems = userOrders[c].items || []
    for (var ci = 0; ci < cItems.length; ci++) {
      var cItem = cItems[ci]
      var cat = cItem.category || cItem.categoryId || '未分类'
      var amt = (cItem.price || 0) * (cItem.quantity || 1)
      if (!categoryMap[cat]) {
        categoryMap[cat] = 0
      }
      categoryMap[cat] += amt
      totalAmount += amt
    }
  }

  var categoryBreakdown = []
  for (var ck in categoryMap) {
    if (categoryMap.hasOwnProperty(ck)) {
      var catAmt = Math.round(categoryMap[ck] * 100) / 100
      categoryBreakdown.push({
        category: ck,
        amount: catAmt,
        percent: totalAmount > 0
          ? Math.round((catAmt / totalAmount) * 10000) / 100
          : 0
      })
    }
  }
  categoryBreakdown.sort(function (a, b) {
    return b.amount - a.amount
  })
  result.categoryBreakdown = categoryBreakdown

  return result
}

/**
 * Pad a number with a leading zero if less than 10
 * @param {number} n
 * @returns {string}
 */
function padZero(n) {
  return n < 10 ? '0' + n : '' + n
}

module.exports = {
  getPeriodStart: getPeriodStart,
  getDishSalesCount: getDishSalesCount,
  getHotTag: getHotTag,
  getTopDishes: getTopDishes,
  getSpendSummary: getSpendSummary
}
