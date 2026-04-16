/**
 * auth.js - Permission validation for cloud functions
 */

/**
 * Check if user has required role
 * @param {object} db - Database instance
 * @param {string} openId - User's WeChat openId
 * @param {string} requiredRole - Required role ('staff' or 'owner')
 * @returns {Promise<object>} { valid, user, error }
 */
async function checkRole(db, openId, requiredRole) {
  if (!openId) {
    return { valid: false, error: '未登录' }
  }

  try {
    // Query by openId field, not by doc ID
    const res = await db.collection('users')
      .where({ openId: openId })
      .limit(1)
      .get()

    const user = res.data && res.data[0]

    if (!user) {
      return { valid: false, error: '用户不存在' }
    }

    if (user.deleted) {
      return { valid: false, error: '账户已删除' }
    }

    if (user.disabled) {
      return { valid: false, error: '账户已禁用' }
    }

    // Owner has all permissions
    if (user.role === 'owner') {
      return { valid: true, user }
    }

    // Staff has limited permissions
    if (user.role === 'staff') {
      if (requiredRole === 'owner') {
        return { valid: false, error: '需要老板权限' }
      }
      return { valid: true, user }
    }

    // Guest has no admin permissions
    return { valid: false, error: '需要员工或老板权限' }
  } catch (err) {
    console.error('checkRole error:', err)
    return { valid: false, error: '权限验证失败' }
  }
}

/**
 * Check if user has specific permission
 * @param {object} db - Database instance
 * @param {string} openId - User's WeChat openId
 * @param {string} permission - Permission to check (e.g., 'canManageMenu')
 * @returns {Promise<object>} { valid, user, error }
 */
async function checkPermission(db, openId, permission) {
  if (!openId) {
    return { valid: false, error: '未登录' }
  }

  try {
    // Query by openId field, not by doc ID
    const res = await db.collection('users')
      .where({ openId: openId })
      .limit(1)
      .get()

    const user = res.data && res.data[0]

    if (!user) {
      return { valid: false, error: '用户不存在' }
    }

    if (user.deleted) {
      return { valid: false, error: '账户已删除' }
    }

    if (user.disabled) {
      return { valid: false, error: '账户已禁用' }
    }

    // Owner has all permissions
    if (user.role === 'owner') {
      return { valid: true, user }
    }

    // Check staff permission
    if (user.role === 'staff') {
      const permissions = user.permissions || {}
      if (permissions[permission]) {
        return { valid: true, user }
      }
      return { valid: false, error: '没有此操作权限' }
    }

    return { valid: false, error: '需要员工或老板权限' }
  } catch (err) {
    console.error('checkPermission error:', err)
    return { valid: false, error: '权限验证失败' }
  }
}

/**
 * Check if user is owner
 * @param {object} db - Database instance
 * @param {string} openId - User's WeChat openId
 * @returns {Promise<object>} { valid, user, error }
 */
async function checkOwner(db, openId) {
  return checkRole(db, openId, 'owner')
}

/**
 * Check if user is staff (or owner)
 * @param {object} db - Database instance
 * @param {string} openId - User's WeChat openId
 * @returns {Promise<object>} { valid, user, error }
 */
async function checkStaff(db, openId) {
  return checkRole(db, openId, 'staff')
}

/**
 * Validate staff login
 * @param {object} db - Database instance
 * @param {string} staffNo - Staff number
 * @param {string} password - Password
 * @returns {Promise<object>} { valid, user, error }
 */
async function validateStaffLogin(db, staffNo, password) {
  try {
    const res = await db.collection('users')
      .where({
        staffNo: staffNo,
        role: db.command.in(['staff', 'owner'])
      })
      .limit(1)
      .get()

    const user = res.data && res.data[0]

    if (!user) {
      return { valid: false, error: '员工号不存在' }
    }

    if (user.disabled) {
      return { valid: false, error: '账户已禁用' }
    }

    if (user.password !== password) {
      return { valid: false, error: '密码错误' }
    }

    return { valid: true, user }
  } catch (err) {
    console.error('validateStaffLogin error:', err)
    return { valid: false, error: '登录验证失败' }
  }
}

module.exports = {
  checkRole,
  checkPermission,
  checkOwner,
  checkStaff,
  validateStaffLogin
}