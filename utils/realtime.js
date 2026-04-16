/**
 * realtime.js - Realtime data synchronization module
 *
 * Uses cloud database watch API to monitor data changes
 * and push updates to connected clients.
 */

var config = require('./config')

// Store active watchers for cleanup
var activeWatchers = {}

/**
 * Watch a single order's status changes
 * @param {string} orderId - Order ID to watch
 * @param {function} onChange - Callback when order changes
 * @returns {object} Watcher object with close() method
 */
function watchOrderStatus(orderId, onChange) {
  if (!config.useCloud || !config.enableRealtimeSync) {
    return null
  }

  var db = wx.cloud.database()

  try {
    var watcher = db.collection('orders')
      .where({
        _id: orderId
      })
      .watch({
        onChange: function (snapshot) {
          if (snapshot.docChanges && snapshot.docChanges.length > 0) {
            var change = snapshot.docChanges[0]
            if (change.doc) {
              onChange(change.doc)
            }
          }
        },
        onError: function (err) {
          console.error('Order watcher error:', err)
        }
      })

    activeWatchers['order_' + orderId] = watcher
    return watcher
  } catch (err) {
    console.error('Failed to setup order watcher:', err)
    return null
  }
}

/**
 * Watch all orders for a specific store (for admin)
 * @param {string} storeId - Store ID to watch
 * @param {function} onChange - Callback when orders change
 * @returns {object} Watcher object with close() method
 */
function watchStoreOrders(storeId, onChange) {
  if (!config.useCloud || !config.enableRealtimeSync) {
    return null
  }

  var db = wx.cloud.database()

  try {
    var watcher = db.collection('orders')
      .where({
        storeId: storeId,
        deleted: db.command.neq(true)
      })
      .watch({
        onChange: function (snapshot) {
          if (snapshot.docChanges && snapshot.docChanges.length > 0) {
            onChange(snapshot.docChanges)
          }
        },
        onError: function (err) {
          console.error('Store orders watcher error:', err)
        }
      })

    activeWatchers['store_' + storeId] = watcher
    return watcher
  } catch (err) {
    console.error('Failed to setup store orders watcher:', err)
    return null
  }
}

/**
 * Watch all orders for a specific user
 * @param {string} userId - User ID to watch
 * @param {function} onChange - Callback when orders change
 * @returns {object} Watcher object with close() method
 */
function watchUserOrders(userId, onChange) {
  if (!config.useCloud || !config.enableRealtimeSync) {
    return null
  }

  var db = wx.cloud.database()

  try {
    var watcher = db.collection('orders')
      .where({
        userId: userId,
        deleted: db.command.neq(true)
      })
      .watch({
        onChange: function (snapshot) {
          if (snapshot.docChanges && snapshot.docChanges.length > 0) {
            onChange(snapshot.docChanges)
          }
        },
        onError: function (err) {
          console.error('User orders watcher error:', err)
        }
      })

    activeWatchers['user_' + userId] = watcher
    return watcher
  } catch (err) {
    console.error('Failed to setup user orders watcher:', err)
    return null
  }
}

/**
 * Watch dishes for menu updates (for admin)
 * @param {string} storeId - Store ID to watch
 * @param {function} onChange - Callback when dishes change
 * @returns {object} Watcher object with close() method
 */
function watchDishes(storeId, onChange) {
  if (!config.useCloud || !config.enableRealtimeSync) {
    return null
  }

  var db = wx.cloud.database()

  try {
    var watcher = db.collection('dishes')
      .where({
        'storeMenus.' + storeId + '.available': true
      })
      .watch({
        onChange: function (snapshot) {
          if (snapshot.docChanges && snapshot.docChanges.length > 0) {
            onChange(snapshot.docChanges)
          }
        },
        onError: function (err) {
          console.error('Dishes watcher error:', err)
        }
      })

    activeWatchers['dishes_' + storeId] = watcher
    return watcher
  } catch (err) {
    console.error('Failed to setup dishes watcher:', err)
    return null
  }
}

/**
 * Close a specific watcher
 * @param {string} watcherKey - Key used to store the watcher
 */
function closeWatcher(watcherKey) {
  if (activeWatchers[watcherKey]) {
    try {
      activeWatchers[watcherKey].close()
    } catch (err) {
      console.error('Failed to close watcher:', err)
    }
    delete activeWatchers[watcherKey]
  }
}

/**
 * Close all active watchers
 */
function closeAllWatchers() {
  for (var key in activeWatchers) {
    if (activeWatchers.hasOwnProperty(key)) {
      try {
        activeWatchers[key].close()
      } catch (err) {
        console.error('Failed to close watcher:', key, err)
      }
    }
  }
  activeWatchers = {}
}

/**
 * Check if realtime sync is enabled
 * @returns {boolean}
 */
function isRealtimeEnabled() {
  return config.useCloud && config.enableRealtimeSync
}

module.exports = {
  watchOrderStatus: watchOrderStatus,
  watchStoreOrders: watchStoreOrders,
  watchUserOrders: watchUserOrders,
  watchDishes: watchDishes,
  closeWatcher: closeWatcher,
  closeAllWatchers: closeAllWatchers,
  isRealtimeEnabled: isRealtimeEnabled
}