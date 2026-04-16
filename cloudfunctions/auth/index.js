/**
 * auth cloud function - Authentication
 *
 * Handles: wxLogin, phoneLogin, staffLogin, logout
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command
const common = require('../common')
const { formatDate, generateId } = common.util
const { validateStaffLogin } = common.auth

exports.main = async (event, context) => {
  const { action, data } = event
  const wxContext = cloud.getWXContext()

  try {
    switch (action) {
      case 'wxLogin':
        return await handleWxLogin(wxContext)
      case 'phoneLogin':
        return await handlePhoneLogin(data, wxContext)
      case 'staffLogin':
        return await handleStaffLogin(data)
      case 'logout':
        return { success: true, data: { message: 'Logged out' } }
      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('auth function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * WeChat login - get/create user by openId
 */
async function handleWxLogin(wxContext) {
  const openId = wxContext.OPENID

  // Find existing user by openId
  const userRes = await db.collection('users')
    .where({ openId: openId })
    .limit(1)
    .get()

  let user = userRes.data && userRes.data[0]

  if (user) {
    // Existing user - update last login time
    if (user.disabled) {
      return { success: false, error: '账户已禁用' }
    }

    await db.collection('users').doc(user._id).update({
      data: {
        lastLoginTime: formatDate(new Date())
      }
    })

    // Remove sensitive data
    user.password = undefined

    return { success: true, data: user }
  }

  // New user - create account
  user = {
    _id: generateId(),
    openId: openId,
    role: 'guest',
    nickname: '',
    avatar: '',
    phone: '',
    points: 0,
    balance: 0,
    disabled: false,
    deleted: false,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    preferences: {
      spicy: 'medium',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: formatDate(new Date()),
    lastLoginTime: formatDate(new Date())
  }

  const res = await db.collection('users').add({ data: user })

  user._id = res.id

  return { success: true, data: user }
}

/**
 * Phone login - bind phone to existing user or create new
 */
async function handlePhoneLogin(data, wxContext) {
  const { phone, verifyCode } = data

  if (!phone) {
    return { success: false, error: 'phone is required' }
  }

  // In production, verify the code with SMS service
  // For now, accept any code for testing

  const openId = wxContext.OPENID

  // Find user by openId
  let userRes = await db.collection('users')
    .where({ openId: openId })
    .limit(1)
    .get()

  let user = userRes.data && userRes.data[0]

  if (user) {
    // Update phone
    await db.collection('users').doc(user._id).update({
      data: {
        phone: phone,
        updateTime: formatDate(new Date())
      }
    })
    user.phone = phone
    user.password = undefined
    return { success: true, data: user }
  }

  // Check if phone already registered
  userRes = await db.collection('users')
    .where({ phone: phone })
    .limit(1)
    .get()

  user = userRes.data && userRes.data[0]

  if (user) {
    // Bind openId to existing user
    await db.collection('users').doc(user._id).update({
      data: {
        openId: openId,
        lastLoginTime: formatDate(new Date())
      }
    })
    user.password = undefined
    return { success: true, data: user }
  }

  // Create new user with phone
  user = {
    _id: generateId(),
    openId: openId,
    phone: phone,
    role: 'guest',
    nickname: '',
    avatar: '',
    points: 0,
    balance: 0,
    disabled: false,
    deleted: false,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    preferences: {
      spicy: 'medium',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: formatDate(new Date()),
    lastLoginTime: formatDate(new Date())
  }

  const res = await db.collection('users').add({ data: user })

  user._id = res.id

  return { success: true, data: user }
}

/**
 * Staff login - staff number + password
 */
async function handleStaffLogin(data) {
  const { staffNo, password } = data

  if (!staffNo || !password) {
    return { success: false, error: 'staffNo and password are required' }
  }

  const authResult = await validateStaffLogin(db, staffNo, password)

  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const user = authResult.user

  // Update last login time
  await db.collection('users').doc(user._id).update({
    data: {
      lastLoginTime: formatDate(new Date())
    }
  })

  // Remove password from response
  user.password = undefined

  return { success: true, data: user }
}