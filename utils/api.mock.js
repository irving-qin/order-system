/**
 * api.js - Data access layer for the restaurant ordering mini program
 *
 * Wraps mock data modules and local storage to provide a Promise-based API.
 * All functions return Promises to simulate async API calls and make it
 * easy to swap in real backend calls later.
 */

var util = require('./util')

// ============================================================
// Helper: safely load mock data modules
// ============================================================

function loadMock(modulePath) {
  try {
    return require(modulePath)
  } catch (e) {
    return null
  }
}

/**
 * Simulate a short async delay then resolve with data
 */
function resolve(data) {
  return new Promise(function (res) {
    setTimeout(function () {
      res(data)
    }, 50)
  })
}

/**
 * Simulate a short async delay then reject with error message
 */
function reject(msg) {
  return new Promise(function (_, rej) {
    setTimeout(function () {
      rej(new Error(msg))
    }, 50)
  })
}

// ============================================================
// Stores
// ============================================================

/**
 * Get all stores
 * @returns {Promise<Array>}
 */
function getStores() {
  var mock = loadMock('../mock/store')
  var stores = (mock && mock.stores) || []
  return resolve(stores)
}

/**
 * Get a single store by id
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
function getStore(id) {
  var mock = loadMock('../mock/store')
  var stores = (mock && mock.stores) || []
  var found = null
  for (var i = 0; i < stores.length; i++) {
    if (stores[i].id === id) {
      found = stores[i]
      break
    }
  }
  return resolve(found)
}

// ============================================================
// Categories
// ============================================================

/**
 * Get all dish categories
 * @returns {Promise<Array>}
 */
function getCategories() {
  var mock = loadMock('../mock/menu')
  var categories = (mock && mock.categories) || []
  return resolve(categories)
}

// ============================================================
// Dishes
// ============================================================

/**
 * Get dishes available at a specific store, with store-specific pricing
 * @param {string} storeId
 * @returns {Promise<Array>}
 */
function getDishes(storeId) {
  var mockMenu = loadMock('../mock/menu')
  var dishes = (mockMenu && mockMenu.dishes) || []

  var result = []

  for (var i = 0; i < dishes.length; i++) {
    var dish = JSON.parse(JSON.stringify(dishes[i]))
    var storeMenu = dish.storeMenus && dish.storeMenus[storeId]

    if (storeMenu && storeMenu.available) {
      dish.price = storeMenu.price
      result.push(dish)
    }
  }

  return resolve(result)
}

/**
 * Get a single dish with store-specific price
 * @param {string} dishId
 * @param {string} storeId
 * @returns {Promise<Object|null>}
 */
function getDish(dishId, storeId) {
  var mockMenu = loadMock('../mock/menu')
  var dishes = (mockMenu && mockMenu.dishes) || []

  var dish = null
  for (var i = 0; i < dishes.length; i++) {
    if (dishes[i].id === dishId) {
      dish = JSON.parse(JSON.stringify(dishes[i]))
      break
    }
  }

  if (dish && storeId && dish.storeMenus && dish.storeMenus[storeId]) {
    dish.price = dish.storeMenus[storeId].price
  }

  return resolve(dish)
}

// ============================================================
// Reviews
// ============================================================

/**
 * Get visible reviews for a specific dish
 * @param {string} dishId
 * @returns {Promise<Array>}
 */
function getDishReviews(dishId) {
  var mockMenu = loadMock('../mock/menu')
  var reviews = (mockMenu && mockMenu.reviews) || []

  // Also load reviews saved to storage
  var storedReviews = wx.getStorageSync('reviews') || []
  var allReviews = reviews.concat(storedReviews)

  var result = allReviews.filter(function (r) {
    return r.dishId === dishId && r.visible !== false
  })

  return resolve(result)
}

// ============================================================
// Orders
// ============================================================

/**
 * Get orders for a specific user (merged from mock and storage)
 * @param {string} userId
 * @returns {Promise<Array>}
 */
function getOrders(userId) {
  var mockOrders = loadMock('../mock/orders')
  var orders = (mockOrders && mockOrders.orders) || []

  var storedOrders = wx.getStorageSync('orders') || []
  var allOrders = orders.concat(storedOrders)

  var result = allOrders.filter(function (o) {
    return o.userId === userId
  })

  // Sort by createTime descending (newest first)
  result.sort(function (a, b) {
    return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
  })

  return resolve(result)
}

/**
 * Get a single order by id
 * @param {string} orderId
 * @returns {Promise<Object|null>}
 */
function getOrder(orderId) {
  var mockOrders = loadMock('../mock/orders')
  var orders = (mockOrders && mockOrders.orders) || []

  var storedOrders = wx.getStorageSync('orders') || []
  var allOrders = orders.concat(storedOrders)

  var found = null
  for (var i = 0; i < allOrders.length; i++) {
    if (allOrders[i].id === orderId) {
      found = allOrders[i]
      break
    }
  }

  return resolve(found)
}

/**
 * Save a new order to local storage
 * @param {Object} order
 * @returns {Promise<Object>} The saved order
 */
function saveOrder(order) {
  var storedOrders = wx.getStorageSync('orders') || []

  if (!order.id) {
    order.id = util.generateId()
  }
  if (!order.orderNo) {
    order.orderNo = util.generateOrderNo()
  }
  if (!order.createTime) {
    order.createTime = new Date().toISOString()
  }

  storedOrders.push(order)
  wx.setStorageSync('orders', storedOrders)

  return resolve(order)
}

/**
 * Update the status of an order
 * @param {string} orderId
 * @param {string} status - New status value
 * @returns {Promise<boolean>}
 */
function updateOrderStatus(orderId, status) {
  var storedOrders = wx.getStorageSync('orders') || []
  var updated = false

  for (var i = 0; i < storedOrders.length; i++) {
    if (storedOrders[i].id === orderId) {
      storedOrders[i].status = status
      storedOrders[i].updateTime = new Date().toISOString()
      updated = true
      break
    }
  }

  if (updated) {
    wx.setStorageSync('orders', storedOrders)
  }

  return resolve(updated)
}

/**
 * Add a note to an order
 * @param {string} orderId
 * @param {string} note
 * @returns {Promise<boolean>}
 */
function addOrderNote(orderId, note) {
  var storedOrders = wx.getStorageSync('orders') || []
  var updated = false

  for (var i = 0; i < storedOrders.length; i++) {
    if (storedOrders[i].id === orderId) {
      if (!storedOrders[i].notes) {
        storedOrders[i].notes = []
      }
      storedOrders[i].notes.push({
        content: note,
        createTime: new Date().toISOString()
      })
      updated = true
      break
    }
  }

  if (updated) {
    wx.setStorageSync('orders', storedOrders)
  }

  return resolve(updated)
}

/**
 * Add a review to an order
 * @param {string} orderId
 * @param {Object} review - Review data
 * @returns {Promise<boolean>}
 */
function addOrderReview(orderId, review) {
  var storedOrders = wx.getStorageSync('orders') || []
  var updated = false

  for (var i = 0; i < storedOrders.length; i++) {
    if (storedOrders[i].id === orderId) {
      storedOrders[i].review = review
      storedOrders[i].hasReview = true
      updated = true
      break
    }
  }

  if (updated) {
    wx.setStorageSync('orders', storedOrders)
  }

  // Also save to reviews storage for cross-reference
  if (review) {
    var storedReviews = wx.getStorageSync('reviews') || []
    review.orderId = orderId
    review.createTime = review.createTime || new Date().toISOString()
    storedReviews.push(review)
    wx.setStorageSync('reviews', storedReviews)
  }

  return resolve(updated)
}

// ============================================================
// Users
// ============================================================

/**
 * Get all users (mock + storage)
 * @returns {Promise<Array>}
 */
function getUsers() {
  var mock = loadMock('../mock/user')
  var users = (mock && mock.users) || []

  var storedUsers = wx.getStorageSync('users') || []

  // Merge: storage overrides mock by id
  var userMap = {}
  for (var i = 0; i < users.length; i++) {
    userMap[users[i].id] = users[i]
  }
  for (var j = 0; j < storedUsers.length; j++) {
    userMap[storedUsers[j].id] = storedUsers[j]
  }

  var result = []
  for (var k in userMap) {
    if (userMap.hasOwnProperty(k)) {
      result.push(userMap[k])
    }
  }

  return resolve(result)
}

/**
 * Get a single user by id
 * @param {string} userId
 * @returns {Promise<Object|null>}
 */
function getUser(userId) {
  return getUsers().then(function (users) {
    var found = null
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === userId) {
        found = users[i]
        break
      }
    }
    return found
  })
}

/**
 * Update a user's role
 * @param {string} userId
 * @param {string} role
 * @returns {Promise<boolean>}
 */
function updateUserRole(userId, role) {
  var storedUsers = wx.getStorageSync('users') || []
  var found = false

  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      storedUsers[i].role = role
      found = true
      break
    }
  }

  if (!found) {
    // Load from mock and add to storage
    var mock = loadMock('../mock/user')
    var users = (mock && mock.users) || []
    for (var j = 0; j < users.length; j++) {
      if (users[j].id === userId) {
        var user = JSON.parse(JSON.stringify(users[j]))
        user.role = role
        storedUsers.push(user)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('users', storedUsers)
  }

  return resolve(found)
}

/**
 * Update a user's permissions
 * @param {string} userId
 * @param {Object} permissions
 * @returns {Promise<boolean>}
 */
function updateUserPermissions(userId, permissions) {
  var storedUsers = wx.getStorageSync('users') || []
  var found = false

  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      storedUsers[i].permissions = permissions
      found = true
      break
    }
  }

  if (!found) {
    var mock = loadMock('../mock/user')
    var users = (mock && mock.users) || []
    for (var j = 0; j < users.length; j++) {
      if (users[j].id === userId) {
        var user = JSON.parse(JSON.stringify(users[j]))
        user.permissions = permissions
        storedUsers.push(user)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('users', storedUsers)
  }

  return resolve(found)
}

/**
 * Toggle user disabled status
 * @param {string} userId
 * @param {boolean} disabled - true to disable, false to enable
 * @returns {Promise<boolean>}
 */
function setUserDisabled(userId, disabled) {
  var storedUsers = wx.getStorageSync('users') || []
  var found = false

  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      storedUsers[i].disabled = disabled
      found = true
      break
    }
  }

  if (!found) {
    // Load from mock and add to storage
    var mock = loadMock('../mock/user')
    var users = (mock && mock.users) || []
    for (var j = 0; j < users.length; j++) {
      if (users[j].id === userId) {
        var user = JSON.parse(JSON.stringify(users[j]))
        user.disabled = disabled
        storedUsers.push(user)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('users', storedUsers)
  }

  return resolve(found)
}

/**
 * Delete a user (soft delete by marking as deleted)
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
function deleteUser(userId) {
  var storedUsers = wx.getStorageSync('users') || []
  var found = false

  // Check if already in storage
  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      storedUsers[i].deleted = true
      storedUsers[i].deleteTime = new Date().toISOString()
      found = true
      break
    }
  }

  if (!found) {
    // Copy from mock and mark as deleted
    var mock = loadMock('../mock/user')
    var users = (mock && mock.users) || []
    for (var j = 0; j < users.length; j++) {
      if (users[j].id === userId) {
        var user = JSON.parse(JSON.stringify(users[j]))
        user.deleted = true
        user.deleteTime = new Date().toISOString()
        storedUsers.push(user)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('users', storedUsers)
  }

  return resolve(found)
}

/**
 * Set user as staff (assign staffNo and password)
 * Auto-generates staffNo if not provided, reuses historical staffNo if available
 * @param {string} userId
 * @param {string} password
 * @returns {Promise<Object>} { success, message, staffNo }
 */
function setUserAsStaff(userId, password) {
  if (!password) {
    password = '123456'
  }
  if (password.length < 4) {
    return resolve({ success: false, message: '密码至少4位' })
  }

  var mock = loadMock('../mock/user')
  var mockUsers = (mock && mock.users) || []
  var storedUsers = wx.getStorageSync('users') || []

  // Find the user
  var user = null
  var userIndex = -1
  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      user = storedUsers[i]
      userIndex = i
      break
    }
  }
  if (!user) {
    for (var j = 0; j < mockUsers.length; j++) {
      if (mockUsers[j].id === userId) {
        user = JSON.parse(JSON.stringify(mockUsers[j]))
        break
      }
    }
  }
  if (!user) {
    return resolve({ success: false, message: '用户不存在' })
  }

  // Check if already staff or owner
  if (user.role === 'owner') {
    return resolve({ success: false, message: '老板账户不能设为员工' })
  }

  // Check for historical staffNo
  var staffNo = null
  if (user.historicalRoles) {
    for (var k = 0; k < user.historicalRoles.length; k++) {
      if (user.historicalRoles[k].role === 'staff') {
        staffNo = user.historicalRoles[k].staffNo
        break
      }
    }
  }

  // Generate new staffNo if no historical one
  if (!staffNo) {
    staffNo = generateStaffNo(mockUsers, storedUsers)
  }

  // Update user
  user.role = 'staff'
  user.staffNo = staffNo
  user.password = password

  // Initialize historicalRoles if not exists
  if (!user.historicalRoles) {
    user.historicalRoles = []
  }

  // Add to historicalRoles if not already recorded
  var hasStaffRecord = false
  for (var m = 0; m < user.historicalRoles.length; m++) {
    if (user.historicalRoles[m].role === 'staff') {
      hasStaffRecord = true
      break
    }
  }
  if (!hasStaffRecord) {
    user.historicalRoles.push({
      role: 'staff',
      staffNo: staffNo,
      from: new Date().toISOString()
    })
  }

  // Save to storage
  if (userIndex >= 0) {
    storedUsers[userIndex] = user
  } else {
    storedUsers.push(user)
  }
  wx.setStorageSync('users', storedUsers)

  return resolve({ success: true, message: '已设为员工', staffNo: staffNo })
}

/**
 * Generate a new unique staff number
 * Format: S + Year + 4-digit sequence, e.g. S20260001
 * @param {Array} mockUsers
 * @param {Array} storedUsers
 * @returns {string} New staff number
 */
function generateStaffNo(mockUsers, storedUsers) {
  var year = new Date().getFullYear()
  var maxSeq = 0

  // Find max sequence from mock users
  for (var i = 0; i < mockUsers.length; i++) {
    var u = mockUsers[i]
    if (u.staffNo && u.staffNo.indexOf('S' + year) === 0) {
      var seq = parseInt(u.staffNo.slice(5), 10)
      if (seq > maxSeq) maxSeq = seq
    }
  }

  // Find max sequence from stored users
  for (var j = 0; j < storedUsers.length; j++) {
    var su = storedUsers[j]
    if (su.staffNo && su.staffNo.indexOf('S' + year) === 0) {
      var seq2 = parseInt(su.staffNo.slice(5), 10)
      if (seq2 > maxSeq) maxSeq = seq2
    }
    // Also check historicalRoles
    if (su.historicalRoles) {
      for (var k = 0; k < su.historicalRoles.length; k++) {
        var hr = su.historicalRoles[k]
        if (hr.staffNo && hr.staffNo.indexOf('S' + year) === 0) {
          var seq3 = parseInt(hr.staffNo.slice(5), 10)
          if (seq3 > maxSeq) maxSeq = seq3
        }
      }
    }
  }

  var newSeq = maxSeq + 1
  var seqStr = util.padZero ? util.padZero(newSeq, 4) : String(newSeq).padStart(4, '0')
  return 'S' + year + seqStr
}

/**
 * Remove staff role from user (keep historical record)
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
function removeStaffRole(userId) {
  var storedUsers = wx.getStorageSync('users') || []
  var found = false

  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].id === userId) {
      var user = storedUsers[i]
      // Record end time in historicalRoles
      if (user.historicalRoles) {
        for (var j = 0; j < user.historicalRoles.length; j++) {
          if (user.historicalRoles[j].role === 'staff' && !user.historicalRoles[j].to) {
            user.historicalRoles[j].to = new Date().toISOString()
            break
          }
        }
      }
      // Reset current role
      user.role = 'guest'
      user.permissions = {
        canManageMenu: false,
        canManageOrders: false,
        canManageReviews: false
      }
      // Note: staffNo is kept in historicalRoles, not cleared
      found = true
      break
    }
  }

  if (!found) {
    var mock = loadMock('../mock/user')
    var users = (mock && mock.users) || []
    for (var m = 0; m < users.length; m++) {
      if (users[m].id === userId) {
        var userCopy = JSON.parse(JSON.stringify(users[m]))
        // Record end time in historicalRoles
        if (!userCopy.historicalRoles) userCopy.historicalRoles = []
        if (userCopy.staffNo) {
          userCopy.historicalRoles.push({
            role: 'staff',
            staffNo: userCopy.staffNo,
            from: null,
            to: new Date().toISOString()
          })
        }
        userCopy.role = 'guest'
        userCopy.staffNo = null
        userCopy.password = null
        userCopy.permissions = {
          canManageMenu: false,
          canManageOrders: false,
          canManageReviews: false
        }
        storedUsers.push(userCopy)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('users', storedUsers)
  }

  return resolve(found)
}

// ============================================================
// Points
// ============================================================

/**
 * Get points balance for a user
 * @param {string} userId
 * @returns {Promise<number>}
 */
function getUserPoints(userId) {
  var key = 'points_' + userId
  var points = wx.getStorageSync(key)
  return resolve(points || 0)
}

/**
 * Get the points transaction log for a user
 * @param {string} userId
 * @returns {Promise<Array>}
 */
function getPointsLog(userId) {
  var key = 'pointsLog_' + userId
  var log = wx.getStorageSync(key) || []

  // Sort newest first
  log.sort(function (a, b) {
    return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
  })

  return resolve(log)
}

/**
 * Add points to a user's account
 * @param {string} userId
 * @param {number} amount - Points to add
 * @param {string} orderId - Associated order id
 * @param {string} description - Description of the transaction
 * @returns {Promise<number>} New balance
 */
function addPoints(userId, amount, orderId, description) {
  var pointsKey = 'points_' + userId
  var logKey = 'pointsLog_' + userId

  var balance = wx.getStorageSync(pointsKey) || 0
  balance += amount
  wx.setStorageSync(pointsKey, balance)

  var log = wx.getStorageSync(logKey) || []
  log.push({
    id: util.generateId(),
    type: 'earn',
    amount: amount,
    balance: balance,
    orderId: orderId || '',
    description: description || '积分获取',
    createTime: new Date().toISOString()
  })
  wx.setStorageSync(logKey, log)

  return resolve(balance)
}

/**
 * Use (deduct) points from a user's account
 * @param {string} userId
 * @param {number} amount - Points to deduct
 * @param {string} orderId - Associated order id
 * @returns {Promise<Object>} { success, balance, message }
 */
function usePoints(userId, amount, orderId) {
  var pointsKey = 'points_' + userId
  var logKey = 'pointsLog_' + userId

  var balance = wx.getStorageSync(pointsKey) || 0

  if (balance < amount) {
    return resolve({ success: false, balance: balance, message: '积分不足' })
  }

  balance -= amount
  wx.setStorageSync(pointsKey, balance)

  var log = wx.getStorageSync(logKey) || []
  log.push({
    id: util.generateId(),
    type: 'use',
    amount: -amount,
    balance: balance,
    orderId: orderId || '',
    description: '积分抵扣',
    createTime: new Date().toISOString()
  })
  wx.setStorageSync(logKey, log)

  return resolve({ success: true, balance: balance, message: '' })
}

// ============================================================
// Favorites
// ============================================================

/**
 * Get favorite dish ids for a user
 * @param {string} userId
 * @returns {Promise<Array>} Array of dish id strings
 */
function getFavorites(userId) {
  var key = 'favorites_' + userId
  var favorites = wx.getStorageSync(key) || []
  return resolve(favorites)
}

/**
 * Toggle a dish as favorite/unfavorite for a user
 * @param {string} userId
 * @param {string} dishId
 * @returns {Promise<Object>} { isFavorite: boolean }
 */
function toggleFavorite(userId, dishId) {
  var key = 'favorites_' + userId
  var favorites = wx.getStorageSync(key) || []

  var index = favorites.indexOf(dishId)
  var isFavorite

  if (index > -1) {
    favorites.splice(index, 1)
    isFavorite = false
  } else {
    favorites.push(dishId)
    isFavorite = true
  }

  wx.setStorageSync(key, favorites)

  return resolve({ isFavorite: isFavorite })
}

// ============================================================
// Addresses
// ============================================================

/**
 * Get addresses for a user
 * @param {string} userId
 * @returns {Promise<Array>}
 */
function getAddresses(userId) {
  var key = 'addresses_' + userId
  var addresses = wx.getStorageSync(key) || []
  return resolve(addresses)
}

/**
 * Save (add or update) an address for a user
 * @param {string} userId
 * @param {Object} address - Address object. If address.id exists, update; otherwise add new.
 * @returns {Promise<Object>} The saved address
 */
function saveAddress(userId, address) {
  var key = 'addresses_' + userId
  var addresses = wx.getStorageSync(key) || []

  if (address.id) {
    // Update existing
    var found = false
    for (var i = 0; i < addresses.length; i++) {
      if (addresses[i].id === address.id) {
        addresses[i] = address
        found = true
        break
      }
    }
    if (!found) {
      addresses.push(address)
    }
  } else {
    // Add new
    address.id = util.generateId()
    addresses.push(address)
  }

  // If marked as default, unset other defaults
  if (address.isDefault) {
    for (var j = 0; j < addresses.length; j++) {
      if (addresses[j].id !== address.id) {
        addresses[j].isDefault = false
      }
    }
  }

  wx.setStorageSync(key, addresses)

  return resolve(address)
}

/**
 * Delete an address for a user
 * @param {string} userId
 * @param {string} addressId
 * @returns {Promise<boolean>}
 */
function deleteAddress(userId, addressId) {
  var key = 'addresses_' + userId
  var addresses = wx.getStorageSync(key) || []

  var newAddresses = addresses.filter(function (a) {
    return a.id !== addressId
  })

  wx.setStorageSync(key, newAddresses)

  return resolve(newAddresses.length < addresses.length)
}

/**
 * Set an address as the default for a user
 * @param {string} userId
 * @param {string} addressId
 * @returns {Promise<boolean>}
 */
function setDefaultAddress(userId, addressId) {
  var key = 'addresses_' + userId
  var addresses = wx.getStorageSync(key) || []
  var found = false

  for (var i = 0; i < addresses.length; i++) {
    if (addresses[i].id === addressId) {
      addresses[i].isDefault = true
      found = true
    } else {
      addresses[i].isDefault = false
    }
  }

  wx.setStorageSync(key, addresses)

  return resolve(found)
}

// ============================================================
// Feedbacks
// ============================================================

/**
 * Get feedbacks filtered by target
 * @param {string} target - Target type to filter by (e.g., 'dish', 'store', 'service'), or empty for all
 * @returns {Promise<Array>}
 */
function getFeedbacks(target) {
  var mockFeedbacks = loadMock('../mock/user')
  var feedbacks = (mockFeedbacks && mockFeedbacks.feedbacks) || []

  var storedFeedbacks = wx.getStorageSync('feedbacks') || []
  var allFeedbacks = feedbacks.concat(storedFeedbacks)

  if (target) {
    allFeedbacks = allFeedbacks.filter(function (f) {
      return f.target === target
    })
  }

  // Sort newest first
  allFeedbacks.sort(function (a, b) {
    return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
  })

  return resolve(allFeedbacks)
}

/**
 * Save a new feedback to local storage
 * @param {Object} feedback
 * @returns {Promise<Object>} The saved feedback
 */
function saveFeedback(feedback) {
  var storedFeedbacks = wx.getStorageSync('feedbacks') || []

  if (!feedback.id) {
    feedback.id = util.generateId()
  }
  if (!feedback.createTime) {
    feedback.createTime = new Date().toISOString()
  }
  feedback.status = feedback.status || 'pending'

  storedFeedbacks.push(feedback)
  wx.setStorageSync('feedbacks', storedFeedbacks)

  return resolve(feedback)
}

/**
 * Update feedback status and optional reply
 * @param {string} id - Feedback id
 * @param {string} status - New status
 * @param {string} reply - Optional reply text
 * @returns {Promise<boolean>}
 */
function updateFeedbackStatus(id, status, reply) {
  var storedFeedbacks = wx.getStorageSync('feedbacks') || []
  var updated = false

  for (var i = 0; i < storedFeedbacks.length; i++) {
    if (storedFeedbacks[i].id === id) {
      storedFeedbacks[i].status = status
      if (reply !== undefined && reply !== null) {
        storedFeedbacks[i].reply = reply
        storedFeedbacks[i].replyTime = new Date().toISOString()
      }
      updated = true
      break
    }
  }

  if (updated) {
    wx.setStorageSync('feedbacks', storedFeedbacks)
  }

  return resolve(updated)
}

// ============================================================
// Banners
// ============================================================

/**
 * Get enabled banners for a specific store
 * @param {string} storeId
 * @returns {Promise<Array>}
 */
function getBanners(storeId) {
  var mockBanners = loadMock('../mock/user')
  var banners = (mockBanners && mockBanners.banners) || []

  var storedBanners = wx.getStorageSync('banners') || []
  var allBanners = banners.concat(storedBanners)

  var result = allBanners.filter(function (b) {
    return b.storeId === storeId && b.enabled !== false
  })

  // Sort by sort order
  result.sort(function (a, b) {
    return (a.sort || 0) - (b.sort || 0)
  })

  return resolve(result)
}

/**
 * Save a banner (add or update) to local storage
 * @param {Object} banner
 * @returns {Promise<Object>} The saved banner
 */
function saveBanner(banner) {
  var storedBanners = wx.getStorageSync('banners') || []

  if (banner.id) {
    // Update existing
    var found = false
    for (var i = 0; i < storedBanners.length; i++) {
      if (storedBanners[i].id === banner.id) {
        storedBanners[i] = banner
        found = true
        break
      }
    }
    if (!found) {
      storedBanners.push(banner)
    }
  } else {
    banner.id = util.generateId()
    storedBanners.push(banner)
  }

  wx.setStorageSync('banners', storedBanners)

  return resolve(banner)
}

/**
 * Delete a banner from local storage
 * @param {string} bannerId
 * @returns {Promise<boolean>}
 */
function deleteBanner(bannerId) {
  var storedBanners = wx.getStorageSync('banners') || []

  var newBanners = storedBanners.filter(function (b) {
    return b.id !== bannerId
  })

  wx.setStorageSync('banners', newBanners)

  return resolve(newBanners.length < storedBanners.length)
}

// ============================================================
// Birthday
// ============================================================

/**
 * Get users who have a birthday today
 * @returns {Promise<Array>}
 */
function getTodayBirthdayUsers() {
  return getUsers().then(function (users) {
    var now = new Date()
    var month = now.getMonth() + 1
    var day = now.getDate()

    var birthdayUsers = users.filter(function (user) {
      if (!user.birthday) return false

      var bDate = new Date(user.birthday)
      return (bDate.getMonth() + 1) === month && bDate.getDate() === day
    })

    return birthdayUsers
  })
}

// ============================================================
// Balance
// ============================================================

var BALANCE_MIN = 0
var BALANCE_MAX = 50000000

/**
 * Clamp balance within valid range [0, 50000000)
 */
function clampBalance(val) {
  if (typeof val !== 'number' || isNaN(val)) val = 0
  if (val < BALANCE_MIN) val = BALANCE_MIN
  if (val >= BALANCE_MAX) val = BALANCE_MAX - 1
  return Math.round(val * 100) / 100
}

/**
 * Get user balance
 * @param {string} userId
 * @returns {Promise<number>}
 */
function getUserBalance(userId) {
  var key = 'balance_' + userId
  var balance = wx.getStorageSync(key)
  if (balance != null) return resolve(clampBalance(balance))

  // Try from mock data
  var mock = loadMock('../mock/user')
  var users = (mock && mock.users) || []
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      return resolve(clampBalance(users[i].balance || 0))
    }
  }
  return resolve(0)
}

/**
 * Deduct balance from a user's account
 * @param {string} userId
 * @param {number} amount
 * @returns {Promise<Object>} { success, balance }
 */
function deductBalance(userId, amount) {
  return getUserBalance(userId).then(function (balance) {
    if (balance < amount) {
      return { success: false, balance: balance }
    }
    var newBalance = clampBalance(balance - amount)
    wx.setStorageSync('balance_' + userId, newBalance)
    return { success: true, balance: newBalance }
  })
}

// ============================================================
// Order Delete (soft delete)
// ============================================================

/**
 * Soft-delete an order (mark as deleted)
 * @param {string} orderId
 * @returns {Promise<boolean>}
 */
function deleteOrder(orderId) {
  // Check stored orders first
  var storedOrders = wx.getStorageSync('orders') || []
  var found = false

  for (var i = 0; i < storedOrders.length; i++) {
    if (storedOrders[i].id === orderId) {
      storedOrders[i].deleted = true
      storedOrders[i].deleteTime = new Date().toISOString()
      found = true
      break
    }
  }

  // If not in storage, copy from mock and mark as deleted
  if (!found) {
    var mockOrders = loadMock('../mock/orders')
    var orders = (mockOrders && mockOrders.orders) || []
    for (var j = 0; j < orders.length; j++) {
      if (orders[j].id === orderId) {
        var copy = JSON.parse(JSON.stringify(orders[j]))
        copy.deleted = true
        copy.deleteTime = new Date().toISOString()
        storedOrders.push(copy)
        found = true
        break
      }
    }
  }

  if (found) {
    wx.setStorageSync('orders', storedOrders)
  }

  return resolve(found)
}

// ============================================================
// Current User Info (local storage based)
// ============================================================

/**
 * Get the currently logged-in user info from local storage
 * @returns {Object|null}
 */
function getUserInfo() {
  return wx.getStorageSync('userInfo') || null
}

/**
 * Save user info to local storage
 * @param {Object} userInfo
 */
function saveUserInfo(userInfo) {
  if (userInfo) {
    if (userInfo.balance != null) {
      userInfo.balance = clampBalance(userInfo.balance)
    }
    wx.setStorageSync('userInfo', userInfo)
  }
}

/**
 * Get the current user's points balance from storage
 * @returns {number}
 */
function getPointsBalance() {
  var userInfo = wx.getStorageSync('userInfo')
  if (userInfo && userInfo.id) {
    var key = 'points_' + userInfo.id
    var points = wx.getStorageSync(key)
    return points || (userInfo.points || 0)
  }
  return 0
}

/**
 * Change staff password
 * @param {string} staffNo
 * @param {string} oldPassword
 * @param {string} newPassword
 * @returns {Promise<Object>} { success, message, permissions }
 */
function changeStaffPassword(staffNo, oldPassword, newPassword) {
  var mock = loadMock('../mock/user')
  var mockUsers = (mock && mock.users) || []
  var storedUsers = wx.getStorageSync('users') || []

  // Find user by staffNo
  var user = null
  var userIndex = -1
  var isStored = false

  for (var i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].staffNo === staffNo) {
      user = storedUsers[i]
      userIndex = i
      isStored = true
      break
    }
  }

  if (!user) {
    for (var j = 0; j < mockUsers.length; j++) {
      if (mockUsers[j].staffNo === staffNo) {
        user = JSON.parse(JSON.stringify(mockUsers[j]))
        break
      }
    }
  }

  if (!user) {
    return resolve({ success: false, message: '用户不存在' })
  }

  // Verify old password
  if (user.password !== oldPassword) {
    return resolve({ success: false, message: '原密码错误' })
  }

  // Update password
  user.password = newPassword
  user.passwordChanged = true
  user.mustChangePassword = false

  // Save
  if (isStored) {
    storedUsers[userIndex] = user
  } else {
    storedUsers.push(user)
  }
  wx.setStorageSync('users', storedUsers)

  return resolve({
    success: true,
    message: '密码修改成功',
    permissions: user.permissions || {}
  })
}

// ============================================================
// Module exports
// ============================================================

module.exports = {
  // Stores
  getStores: getStores,
  getStore: getStore,

  // Categories
  getCategories: getCategories,

  // Dishes
  getDishes: getDishes,
  getDish: getDish,
  getDishReviews: getDishReviews,

  // Orders
  getOrders: getOrders,
  getOrder: getOrder,
  saveOrder: saveOrder,
  updateOrderStatus: updateOrderStatus,
  addOrderNote: addOrderNote,
  addOrderReview: addOrderReview,
  deleteOrder: deleteOrder,

  // Users
  getUsers: getUsers,
  getUser: getUser,
  updateUserRole: updateUserRole,
  updateUserPermissions: updateUserPermissions,
  setUserDisabled: setUserDisabled,
  deleteUser: deleteUser,
  setUserAsStaff: setUserAsStaff,
  removeStaffRole: removeStaffRole,
  changeStaffPassword: changeStaffPassword,

  // Points
  getUserPoints: getUserPoints,
  getPointsLog: getPointsLog,
  addPoints: addPoints,
  usePoints: usePoints,

  // Favorites
  getFavorites: getFavorites,
  toggleFavorite: toggleFavorite,

  // Addresses
  getAddresses: getAddresses,
  saveAddress: saveAddress,
  deleteAddress: deleteAddress,
  setDefaultAddress: setDefaultAddress,

  // Feedbacks
  getFeedbacks: getFeedbacks,
  saveFeedback: saveFeedback,
  updateFeedbackStatus: updateFeedbackStatus,

  // Banners
  getBanners: getBanners,
  saveBanner: saveBanner,
  deleteBanner: deleteBanner,

  // Birthday
  getTodayBirthdayUsers: getTodayBirthdayUsers,

  // Balance
  BALANCE_MAX: BALANCE_MAX,
  clampBalance: clampBalance,
  getUserBalance: getUserBalance,
  deductBalance: deductBalance,

  // Current User
  getUserInfo: getUserInfo,
  saveUserInfo: saveUserInfo,
  getPointsBalance: getPointsBalance
}
