/**
 * cart.js - Cart management module for the restaurant ordering mini program
 *
 * Works with app.globalData.cartItems as the source of truth.
 * All mutations call app.saveCart() to persist changes.
 */

/**
 * Get the app instance
 * @returns {Object} App instance
 */
function getApp_() {
  return getApp()
}

/**
 * Get the current cart items from app globalData
 * @returns {Array} Cart items array
 */
function getCart() {
  var app = getApp_()
  return app.globalData.cartItems || []
}

/**
 * Add an item to the cart. If the dish already exists, increment its quantity by 1.
 * @param {Object} dish - Dish object with id, name, price, thumbnail, categoryId
 * @param {string} storeId - The store id the dish belongs to
 */
function addItem(dish, storeId) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  var existingIndex = -1
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].dishId === dish.id) {
      existingIndex = i
      break
    }
  }

  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1
  } else {
    cart.push({
      dishId: dish.id,
      name: dish.name,
      price: dish.price,
      thumbnail: dish.thumbnail || '',
      energy: dish.energy || 0,
      quantity: 1,
      isPack: false,
      storeId: storeId || ''
    })
  }

  app.globalData.cartItems = cart
  app.saveCart()
}

/**
 * Remove an item from the cart entirely
 * @param {string} dishId - The dish id to remove
 */
function removeItem(dishId) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  app.globalData.cartItems = cart.filter(function (item) {
    return item.dishId !== dishId
  })

  app.saveCart()
}

/**
 * Update the quantity of a specific cart item. Removes the item if quantity <= 0.
 * @param {string} dishId - The dish id to update
 * @param {number} quantity - The new quantity
 */
function updateQuantity(dishId, quantity) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  if (quantity <= 0) {
    app.globalData.cartItems = cart.filter(function (item) {
      return item.dishId !== dishId
    })
  } else {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].dishId === dishId) {
        cart[i].quantity = quantity
        break
      }
    }
    app.globalData.cartItems = cart
  }

  app.saveCart()
}

/**
 * Toggle the isPack flag for a specific cart item
 * @param {string} dishId - The dish id to toggle pack status
 */
function togglePack(dishId) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].dishId === dishId) {
      cart[i].isPack = !cart[i].isPack
      break
    }
  }

  app.globalData.cartItems = cart
  app.saveCart()
}

/**
 * Clear all items from the cart
 */
function clearCart() {
  var app = getApp_()
  app.globalData.cartItems = []
  app.saveCart()
}

/**
 * Get a summary of the current cart
 * @returns {Object} Cart summary with items, count, subtotal, packFee, packItems, dineItems
 */
function getCartSummary() {
  var app = getApp_()
  var items = app.globalData.cartItems || []

  var count = 0
  var subtotal = 0
  var packFee = 0
  var packItems = []
  var dineItems = []

  for (var i = 0; i < items.length; i++) {
    var item = items[i]
    count += item.quantity
    subtotal += item.price * item.quantity

    if (item.isPack) {
      packItems.push(item)
      packFee += 0.5 * item.quantity
    } else {
      dineItems.push(item)
    }
  }

  return {
    items: items,
    count: count,
    subtotal: Math.round(subtotal * 100) / 100,
    packFee: Math.round(packFee * 100) / 100,
    packItems: packItems,
    dineItems: dineItems
  }
}

/**
 * Get the quantity of a specific dish in the cart
 * @param {string} dishId - The dish id to look up
 * @returns {number} Quantity of the dish in the cart, 0 if not found
 */
function getItemQuantity(dishId) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].dishId === dishId) {
      return cart[i].quantity
    }
  }

  return 0
}

/**
 * Update the remark for a specific cart item
 * @param {string} dishId - The dish id to update
 * @param {string} remark - The remark text
 */
function updateRemark(dishId, remark) {
  var app = getApp_()
  var cart = app.globalData.cartItems || []

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].dishId === dishId) {
      cart[i].remark = remark || ''
      break
    }
  }

  app.globalData.cartItems = cart
  app.saveCart()
}

module.exports = {
  getCart: getCart,
  addItem: addItem,
  removeItem: removeItem,
  updateQuantity: updateQuantity,
  togglePack: togglePack,
  clearCart: clearCart,
  getCartSummary: getCartSummary,
  getItemQuantity: getItemQuantity,
  updateRemark: updateRemark
}
