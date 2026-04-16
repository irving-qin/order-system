/**
 * user cloud function - User management
 *
 * Handles: list, get, updateRole, updatePermissions, setDisabled, delete,
 *          setStaff, removeStaff, changePassword,
 *          getPoints, getPointsLog, addPoints, usePoints,
 *          getBalance, deductBalance,
 *          getFavorites, toggleFavorite,
 *          getAddresses, saveAddress, deleteAddress, setDefaultAddress
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command
const common = require('../common')
const { formatDate, generateId, generateStaffNo, clampBalance } = common.util
const { checkOwner, checkStaff } = common.auth

exports.main = async (event, context) => {
  const { action, data } = event
  const wxContext = cloud.getWXContext()

  try {
    switch (action) {
      // User CRUD
      case 'list':
        return await handleList(data, wxContext)
      case 'get':
        return await handleGet(data)
      case 'updateRole':
        return await handleUpdateRole(data, wxContext)
      case 'updatePermissions':
        return await handleUpdatePermissions(data, wxContext)
      case 'setDisabled':
        return await handleSetDisabled(data, wxContext)
      case 'delete':
        return await handleDelete(data, wxContext)

      // Staff management
      case 'setStaff':
        return await handleSetStaff(data, wxContext)
      case 'removeStaff':
        return await handleRemoveStaff(data, wxContext)
      case 'changePassword':
        return await handleChangePassword(data)

      // Points
      case 'getPoints':
        return await handleGetPoints(data)
      case 'getPointsLog':
        return await handleGetPointsLog(data)
      case 'addPoints':
        return await handleAddPoints(data)
      case 'usePoints':
        return await handleUsePoints(data)

      // Balance
      case 'getBalance':
        return await handleGetBalance(data)
      case 'deductBalance':
        return await handleDeductBalance(data)

      // Favorites
      case 'getFavorites':
        return await handleGetFavorites(data)
      case 'toggleFavorite':
        return await handleToggleFavorite(data)

      // Addresses
      case 'getAddresses':
        return await handleGetAddresses(data)
      case 'saveAddress':
        return await handleSaveAddress(data)
      case 'deleteAddress':
        return await handleDeleteAddress(data)
      case 'setDefaultAddress':
        return await handleSetDefaultAddress(data)

      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('user function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * Get all users (admin only)
 */
async function handleList(data, wxContext) {
  const { limit = 100, skip = 0 } = data

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const res = await db.collection('users')
    .where({ deleted: _.neq(true) })
    .skip(skip)
    .limit(limit)
    .get()

  // Remove sensitive data
  const users = (res.data || []).map(user => ({
    ...user,
    password: undefined
  }))

  return { success: true, data: users }
}

/**
 * Get a single user
 */
async function handleGet(data) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const res = await db.collection('users').doc(userId).get()

  if (!res.data) {
    return { success: false, error: 'User not found' }
  }

  // Remove sensitive data
  const user = res.data
  user.password = undefined

  return { success: true, data: user }
}

/**
 * Update user role (owner only)
 */
async function handleUpdateRole(data, wxContext) {
  const { userId, role } = data

  if (!userId || !role) {
    return { success: false, error: 'userId and role are required' }
  }

  if (!['guest', 'staff', 'owner'].includes(role)) {
    return { success: false, error: 'Invalid role' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  // Get target user
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  // Cannot change owner role
  if (user.role === 'owner') {
    return { success: false, error: 'Cannot change owner role' }
  }

  const res = await db.collection('users').doc(userId).update({
    data: {
      role: role,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Update user permissions (owner only)
 */
async function handleUpdatePermissions(data, wxContext) {
  const { userId, permissions } = data

  if (!userId || !permissions) {
    return { success: false, error: 'userId and permissions are required' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const res = await db.collection('users').doc(userId).update({
    data: {
      permissions: permissions,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Set user disabled status (owner only)
 */
async function handleSetDisabled(data, wxContext) {
  const { userId, disabled } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const res = await db.collection('users').doc(userId).update({
    data: {
      disabled: disabled || false,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Delete a user (soft delete) - owner only
 */
async function handleDelete(data, wxContext) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const res = await db.collection('users').doc(userId).update({
    data: {
      deleted: true,
      deleteTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Set user as staff - owner only
 */
async function handleSetStaff(data, wxContext) {
  const { userId, password } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const defaultPassword = password || '123456'
  if (defaultPassword.length < 4) {
    return { success: false, error: '密码至少4位' }
  }

  // Get user
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: '用户不存在' }
  }

  // Cannot set owner as staff
  if (user.role === 'owner') {
    return { success: false, error: '老板账户不能设为员工' }
  }

  // Generate staff number
  const staffNo = await generateStaffNo(db)

  // Initialize historical roles if needed
  const historicalRoles = user.historicalRoles || []

  // Update user
  const res = await db.collection('users').doc(userId).update({
    data: {
      role: 'staff',
      staffNo: staffNo,
      password: defaultPassword,
      permissions: {
        canManageMenu: false,
        canManageOrders: false,
        canManageReviews: false
      },
      historicalRoles: _.push({
        role: 'staff',
        staffNo: staffNo,
        from: formatDate(new Date()),
        to: null
      }),
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { staffNo: staffNo, updated: res.stats.updated } }
}

/**
 * Remove staff role - owner only
 */
async function handleRemoveStaff(data, wxContext) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  // Check permission - owner only
  const authResult = await checkOwner(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  // Get user
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: '用户不存在' }
  }

  if (user.role !== 'staff') {
    return { success: false, error: '用户不是员工' }
  }

  // Update historicalRoles - set to date for current staff role
  const historicalRoles = (user.historicalRoles || []).map(hr => {
    if (hr.role === 'staff' && !hr.to) {
      hr.to = formatDate(new Date())
    }
    return hr
  })

  const res = await db.collection('users').doc(userId).update({
    data: {
      role: 'guest',
      permissions: {
        canManageMenu: false,
        canManageOrders: false,
        canManageReviews: false
      },
      historicalRoles: historicalRoles,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Change staff password
 */
async function handleChangePassword(data) {
  const { staffNo, oldPassword, newPassword } = data

  if (!staffNo || !oldPassword || !newPassword) {
    return { success: false, error: 'staffNo, oldPassword and newPassword are required' }
  }

  if (newPassword.length < 4) {
    return { success: false, error: '新密码至少4位' }
  }

  // Find user by staffNo
  const userRes = await db.collection('users')
    .where({ staffNo: staffNo })
    .limit(1)
    .get()

  const user = userRes.data && userRes.data[0]

  if (!user) {
    return { success: false, error: '用户不存在' }
  }

  if (user.password !== oldPassword) {
    return { success: false, error: '原密码错误' }
  }

  const res = await db.collection('users').doc(user._id).update({
    data: {
      password: newPassword,
      passwordChanged: true,
      mustChangePassword: false,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { permissions: user.permissions || {} } }
}

/**
 * Get user points
 */
async function handleGetPoints(data) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  return { success: true, data: user.points || 0 }
}

/**
 * Get points log
 */
async function handleGetPointsLog(data) {
  const { userId, limit = 100 } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const res = await db.collection('points_log')
    .where({ userId: userId })
    .orderBy('createTime', 'desc')
    .limit(limit)
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Add points
 */
async function handleAddPoints(data) {
  const { userId, amount, orderId, description } = data

  if (!userId || !amount) {
    return { success: false, error: 'userId and amount are required' }
  }

  // Get current points
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  const currentPoints = user.points || 0
  const newPoints = currentPoints + amount

  // Update user points
  await db.collection('users').doc(userId).update({
    data: {
      points: newPoints,
      updateTime: formatDate(new Date())
    }
  })

  // Add log entry
  await db.collection('points_log').add({
    data: {
      _id: generateId(),
      userId: userId,
      type: 'earn',
      amount: amount,
      balance: newPoints,
      orderId: orderId || '',
      description: description || '积分获取',
      createTime: formatDate(new Date())
    }
  })

  return { success: true, data: newPoints }
}

/**
 * Use points
 */
async function handleUsePoints(data) {
  const { userId, amount, orderId } = data

  if (!userId || !amount) {
    return { success: false, error: 'userId and amount are required' }
  }

  // Get current points
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  const currentPoints = user.points || 0

  if (currentPoints < amount) {
    return { success: false, error: '积分不足', data: { balance: currentPoints } }
  }

  const newPoints = currentPoints - amount

  // Update user points
  await db.collection('users').doc(userId).update({
    data: {
      points: newPoints,
      updateTime: formatDate(new Date())
    }
  })

  // Add log entry
  await db.collection('points_log').add({
    data: {
      _id: generateId(),
      userId: userId,
      type: 'use',
      amount: -amount,
      balance: newPoints,
      orderId: orderId || '',
      description: '积分抵扣',
      createTime: formatDate(new Date())
    }
  })

  return { success: true, data: { balance: newPoints } }
}

/**
 * Get user balance
 */
async function handleGetBalance(data) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  return { success: true, data: clampBalance(user.balance || 0) }
}

/**
 * Deduct balance
 */
async function handleDeductBalance(data) {
  const { userId, amount } = data

  if (!userId || !amount) {
    return { success: false, error: 'userId and amount are required' }
  }

  // Get current balance
  const userRes = await db.collection('users').doc(userId).get()
  const user = userRes.data

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  const currentBalance = clampBalance(user.balance || 0)

  if (currentBalance < amount) {
    return { success: false, error: '余额不足', data: { balance: currentBalance } }
  }

  const newBalance = clampBalance(currentBalance - amount)

  // Update user balance
  await db.collection('users').doc(userId).update({
    data: {
      balance: newBalance,
      updateTime: formatDate(new Date())
    }
  })

  return { success: true, data: { balance: newBalance } }
}

/**
 * Get user favorites
 */
async function handleGetFavorites(data) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const res = await db.collection('favorites')
    .where({ userId: userId })
    .get()

  const favorites = (res.data || []).map(f => f.dishId)

  return { success: true, data: favorites }
}

/**
 * Toggle favorite
 */
async function handleToggleFavorite(data) {
  const { userId, dishId } = data

  if (!userId || !dishId) {
    return { success: false, error: 'userId and dishId are required' }
  }

  // Check if exists
  const res = await db.collection('favorites')
    .where({
      userId: userId,
      dishId: dishId
    })
    .limit(1)
    .get()

  const existing = res.data && res.data[0]

  if (existing) {
    // Remove
    await db.collection('favorites').doc(existing._id).remove()
    return { success: true, data: { isFavorite: false } }
  } else {
    // Add
    await db.collection('favorites').add({
      data: {
        _id: generateId(),
        userId: userId,
        dishId: dishId,
        createTime: formatDate(new Date())
      }
    })
    return { success: true, data: { isFavorite: true } }
  }
}

/**
 * Get user addresses
 */
async function handleGetAddresses(data) {
  const { userId } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  const res = await db.collection('addresses')
    .where({ userId: userId })
    .orderBy('isDefault', 'desc')
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Save address
 */
async function handleSaveAddress(data) {
  const { userId, address } = data

  if (!userId || !address) {
    return { success: false, error: 'userId and address are required' }
  }

  // Generate ID if new address
  if (!address._id && !address.id) {
    address._id = generateId()
  }

  address.userId = userId
  address.updateTime = formatDate(new Date())

  // If this is the default address, unset other defaults
  if (address.isDefault) {
    // Get all user addresses and unset defaults
    const existingRes = await db.collection('addresses')
      .where({ userId: userId })
      .get()

    for (const existing of (existingRes.data || [])) {
      if (existing._id !== address._id && existing.isDefault) {
        await db.collection('addresses').doc(existing._id).update({
          data: { isDefault: false }
        })
      }
    }
  }

  // Check if address exists
  const existingRes = await db.collection('addresses')
    .where({
      userId: userId,
      _id: address._id
    })
    .limit(1)
    .get()

  const existing = existingRes.data && existingRes.data[0]

  if (existing) {
    // Update
    await db.collection('addresses').doc(address._id).update({ data: address })
  } else {
    // Create
    address.createTime = formatDate(new Date())
    await db.collection('addresses').add({ data: address })
  }

  return { success: true, data: address }
}

/**
 * Delete address
 */
async function handleDeleteAddress(data) {
  const { userId, addressId } = data

  if (!userId || !addressId) {
    return { success: false, error: 'userId and addressId are required' }
  }

  const res = await db.collection('addresses').doc(addressId).remove()

  return { success: true, data: { deleted: res.stats.removed } }
}

/**
 * Set default address
 */
async function handleSetDefaultAddress(data) {
  const { userId, addressId } = data

  if (!userId || !addressId) {
    return { success: false, error: 'userId and addressId are required' }
  }

  // Unset all defaults first
  const existingRes = await db.collection('addresses')
    .where({ userId: userId })
    .get()

  for (const existing of (existingRes.data || [])) {
    if (existing._id !== addressId && existing.isDefault) {
      await db.collection('addresses').doc(existing._id).update({
        data: { isDefault: false }
      })
    }
  }

  // Set the target as default
  await db.collection('addresses').doc(addressId).update({
    data: { isDefault: true }
  })

  return { success: true, data: { updated: true } }
}