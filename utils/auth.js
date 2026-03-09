/**
 * auth.js - Permission and role management for the restaurant ordering mini program
 *
 * Manages user roles (guest / staff / owner), permission checks,
 * staff login/logout, and admin access gating.
 */

/**
 * Role permission definitions
 * Staff permissions are individually granted; owner always has all permissions.
 */
var ROLE_GUEST = 'guest'
var ROLE_STAFF = 'staff'
var ROLE_OWNER = 'owner'

/**
 * Get the app instance
 * @returns {Object} App instance
 */
function getApp_() {
  return getApp()
}

/**
 * Get the current user's role from app.globalData
 * @returns {string} 'guest' | 'staff' | 'owner'
 */
function getRole() {
  var app = getApp_()
  return app.globalData.role || ROLE_GUEST
}

/**
 * Check if the current user is a guest
 * @returns {boolean}
 */
function isGuest() {
  return getRole() === ROLE_GUEST
}

/**
 * Check if the current user is staff
 * @returns {boolean}
 */
function isStaff() {
  return getRole() === ROLE_STAFF
}

/**
 * Check if the current user is the owner
 * @returns {boolean}
 */
function isOwner() {
  return getRole() === ROLE_OWNER
}

/**
 * Check if the current user has a specific permission.
 * Valid permission keys: 'canManageMenu', 'canManageOrders', 'canManageReviews'
 * The owner role always has all permissions.
 * @param {string} permission - The permission key to check
 * @returns {boolean}
 */
function hasPermission(permission) {
  if (isOwner()) {
    return true
  }

  var app = getApp_()
  var permissions = app.globalData.permissions || {}
  return !!permissions[permission]
}

/**
 * Authenticate a staff member using staff number and password.
 * Verifies against mock user data stored in the users mock module.
 * On success, updates app.globalData and local storage.
 * @param {string} staffNo - Staff number
 * @param {string} password - Password
 * @returns {Object} { success: true, user: Object } or { success: false, message: string }
 */
function staffLogin(staffNo, password) {
  if (!staffNo || !password) {
    return { success: false, message: '请输入工号和密码' }
  }

  // Load mock user data
  var users = []
  try {
    var mockUsers = require('../mock/user')
    users = mockUsers.users || mockUsers || []
  } catch (e) {
    // If mock data is not available, try storage
    users = wx.getStorageSync('users') || []
  }

  // Find matching staff user
  var matchedUser = null
  for (var i = 0; i < users.length; i++) {
    var user = users[i]
    if (user.staffNo === staffNo && user.password === password) {
      matchedUser = user
      break
    }
  }

  if (!matchedUser) {
    return { success: false, message: '工号或密码错误' }
  }

  if (matchedUser.role !== ROLE_STAFF && matchedUser.role !== ROLE_OWNER) {
    return { success: false, message: '该账号无员工权限' }
  }

  // Update app globalData
  var app = getApp_()
  var userInfo = {
    id: matchedUser.id,
    name: matchedUser.name,
    avatar: matchedUser.avatar || '',
    staffNo: matchedUser.staffNo,
    role: matchedUser.role,
    permissions: matchedUser.permissions || {}
  }

  app.globalData.userInfo = userInfo
  app.globalData.role = matchedUser.role
  app.globalData.permissions = matchedUser.permissions || {}

  // Persist to storage
  wx.setStorageSync('userInfo', userInfo)

  return { success: true, user: userInfo }
}

/**
 * Log out the current user and reset to guest role
 */
function logout() {
  var app = getApp_()

  app.globalData.userInfo = null
  app.globalData.role = ROLE_GUEST
  app.globalData.permissions = {}

  wx.removeStorageSync('userInfo')
}

/**
 * Check if the current user has admin access (staff or owner).
 * If not, redirect to profile page and show a toast notification.
 * @returns {boolean} true if the user has admin access, false otherwise
 */
function checkAdminAccess() {
  if (isStaff() || isOwner()) {
    return true
  }

  wx.showToast({
    title: '需要员工权限',
    icon: 'none',
    duration: 2000
  })

  wx.switchTab({
    url: '/pages/profile/profile'
  })

  return false
}

module.exports = {
  getRole: getRole,
  isGuest: isGuest,
  isStaff: isStaff,
  isOwner: isOwner,
  hasPermission: hasPermission,
  staffLogin: staffLogin,
  logout: logout,
  checkAdminAccess: checkAdminAccess
}
