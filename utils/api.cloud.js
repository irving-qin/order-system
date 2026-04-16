/**
 * api.cloud.js - Cloud development implementation of API layer
 *
 * All API calls are routed through cloud functions.
 */

var config = require('./config')
var util = require('./util')

// ============================================================
// Helper: Call cloud function with action and data
// ============================================================

function callCloud(name, action, data) {
  return wx.cloud.callFunction({
    name: name,
    data: {
      action: action,
      data: data
    }
  }).then(function (res) {
    if (res.result && res.result.success) {
      return res.result.data
    }
    // Handle error cases
    if (res.result && res.result.error) {
      throw new Error(res.result.error)
    }
    return res.result
  }).catch(function (err) {
    console.error('Cloud function call failed:', name, action, err)
    throw err
  })
}

// ============================================================
// Stores
// ============================================================

function getStores() {
  return callCloud('store', 'list', {})
}

function getStore(id) {
  return callCloud('store', 'get', { id: id })
}

// ============================================================
// Categories
// ============================================================

function getCategories() {
  return callCloud('menu', 'getCategories', {})
}

// ============================================================
// Dishes
// ============================================================

function getDishes(storeId) {
  return callCloud('menu', 'getDishes', { storeId: storeId })
}

function getDish(dishId, storeId) {
  return callCloud('menu', 'getDish', { dishId: dishId, storeId: storeId })
}

function getDishReviews(dishId) {
  return callCloud('menu', 'getReviews', { dishId: dishId })
}

// ============================================================
// Orders
// ============================================================

function getOrders(userId) {
  return callCloud('order', 'list', { userId: userId })
}

function getOrder(orderId) {
  return callCloud('order', 'get', { orderId: orderId })
}

function saveOrder(order) {
  if (!order.id) {
    order.id = util.generateId()
  }
  if (!order.orderNo) {
    order.orderNo = util.generateOrderNo()
  }
  if (!order.createTime) {
    order.createTime = util.formatTime(new Date())
  }
  return callCloud('order', 'create', order)
}

function updateOrderStatus(orderId, status) {
  return callCloud('order', 'updateStatus', { orderId: orderId, status: status })
}

function addOrderNote(orderId, note) {
  return callCloud('order', 'addNote', { orderId: orderId, note: note })
}

function addOrderReview(orderId, review) {
  return callCloud('order', 'addReview', { orderId: orderId, review: review })
}

function deleteOrder(orderId) {
  return callCloud('order', 'delete', { orderId: orderId })
}

// ============================================================
// Users
// ============================================================

function getUsers() {
  return callCloud('user', 'list', {})
}

function getUser(userId) {
  return callCloud('user', 'get', { userId: userId })
}

function updateUserRole(userId, role) {
  return callCloud('user', 'updateRole', { userId: userId, role: role })
}

function updateUserPermissions(userId, permissions) {
  return callCloud('user', 'updatePermissions', { userId: userId, permissions: permissions })
}

function setUserDisabled(userId, disabled) {
  return callCloud('user', 'setDisabled', { userId: userId, disabled: disabled })
}

function deleteUser(userId) {
  return callCloud('user', 'delete', { userId: userId })
}

function setUserAsStaff(userId, password) {
  return callCloud('user', 'setStaff', { userId: userId, password: password })
}

function removeStaffRole(userId) {
  return callCloud('user', 'removeStaff', { userId: userId })
}

function changeStaffPassword(staffNo, oldPassword, newPassword) {
  return callCloud('user', 'changePassword', {
    staffNo: staffNo,
    oldPassword: oldPassword,
    newPassword: newPassword
  })
}

// ============================================================
// Points
// ============================================================

function getUserPoints(userId) {
  return callCloud('user', 'getPoints', { userId: userId })
}

function getPointsLog(userId) {
  return callCloud('user', 'getPointsLog', { userId: userId })
}

function addPoints(userId, amount, orderId, description) {
  return callCloud('user', 'addPoints', {
    userId: userId,
    amount: amount,
    orderId: orderId,
    description: description
  })
}

function usePoints(userId, amount, orderId) {
  return callCloud('user', 'usePoints', {
    userId: userId,
    amount: amount,
    orderId: orderId
  })
}

// ============================================================
// Favorites
// ============================================================

function getFavorites(userId) {
  return callCloud('user', 'getFavorites', { userId: userId })
}

function toggleFavorite(userId, dishId) {
  return callCloud('user', 'toggleFavorite', { userId: userId, dishId: dishId })
}

// ============================================================
// Addresses
// ============================================================

function getAddresses(userId) {
  return callCloud('user', 'getAddresses', { userId: userId })
}

function saveAddress(userId, address) {
  return callCloud('user', 'saveAddress', { userId: userId, address: address })
}

function deleteAddress(userId, addressId) {
  return callCloud('user', 'deleteAddress', { userId: userId, addressId: addressId })
}

function setDefaultAddress(userId, addressId) {
  return callCloud('user', 'setDefaultAddress', { userId: userId, addressId: addressId })
}

// ============================================================
// Feedbacks
// ============================================================

function getFeedbacks(target) {
  return callCloud('feedback', 'list', { target: target })
}

function saveFeedback(feedback) {
  if (!feedback.id) {
    feedback.id = util.generateId()
  }
  if (!feedback.createTime) {
    feedback.createTime = util.formatTime(new Date())
  }
  feedback.status = feedback.status || 'pending'
  return callCloud('feedback', 'create', feedback)
}

function updateFeedbackStatus(id, status, reply) {
  return callCloud('feedback', 'updateStatus', {
    id: id,
    status: status,
    reply: reply
  })
}

// ============================================================
// Banners
// ============================================================

function getBanners(storeId) {
  return callCloud('store', 'getBanners', { storeId: storeId })
}

function saveBanner(banner) {
  return callCloud('store', 'saveBanner', { banner: banner })
}

function deleteBanner(bannerId) {
  return callCloud('store', 'deleteBanner', { bannerId: bannerId })
}

// ============================================================
// Birthday
// ============================================================

function getTodayBirthdayUsers() {
  return callCloud('store', 'getBirthdayUsers', {})
}

// ============================================================
// Balance
// ============================================================

var BALANCE_MAX = 50000000

function clampBalance(val) {
  if (typeof val !== 'number' || isNaN(val)) val = 0
  if (val < 0) val = 0
  if (val >= BALANCE_MAX) val = BALANCE_MAX - 1
  return Math.round(val * 100) / 100
}

function getUserBalance(userId) {
  return callCloud('user', 'getBalance', { userId: userId })
}

function deductBalance(userId, amount) {
  return callCloud('user', 'deductBalance', { userId: userId, amount: amount })
}

// ============================================================
// Current User Info (synced from cloud)
// ============================================================

function getUserInfo() {
  return wx.getStorageSync('userInfo') || null
}

function saveUserInfo(userInfo) {
  if (userInfo) {
    if (userInfo.balance != null) {
      userInfo.balance = clampBalance(userInfo.balance)
    }
    wx.setStorageSync('userInfo', userInfo)
  }
}

function getPointsBalance() {
  var userInfo = wx.getStorageSync('userInfo')
  if (userInfo && userInfo.id) {
    return getUserPoints(userInfo.id)
  }
  return Promise.resolve(0)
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