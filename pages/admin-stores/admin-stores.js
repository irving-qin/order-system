var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    stores: [],
    showForm: false,
    editingStore: null,
    form: {
      id: '',
      name: '',
      address: '',
      phone: '',
      businessHours: '',
      openTime: '09:00',
      closeTime: '22:00',
      openDays: [0, 1, 2, 3, 4, 5, 6], // 0=Sunday, 1=Monday, ..., 6=Saturday
      status: 'open'
    },
    dayNames: ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    this.loadStores()
  },

  /**
   * Load all stores from mock + storage
   */
  loadStores: function () {
    var mockStore = null
    try {
      mockStore = require('../../mock/store')
    } catch (e) {}
    var mockStores = (mockStore && mockStore.stores) || []

    var storedStores = wx.getStorageSync('stores') || []

    // Merge: storage overrides by id
    var storeMap = {}
    for (var i = 0; i < mockStores.length; i++) {
      storeMap[mockStores[i].id] = mockStores[i]
    }
    for (var j = 0; j < storedStores.length; j++) {
      storeMap[storedStores[j].id] = storedStores[j]
    }

    var stores = []
    for (var k in storeMap) {
      if (storeMap.hasOwnProperty(k)) {
        var store = storeMap[k]
        store.statusText = store.status === 'open' ? '营业中' : '已休息'
        stores.push(store)
      }
    }

    this.setData({ stores: stores })
  },

  /**
   * Show form for adding a new store
   */
  onAdd: function () {
    this.setData({
      showForm: true,
      editingStore: null,
      form: {
        id: '',
        name: '',
        address: '',
        phone: '',
        businessHours: '',
        openTime: '09:00',
        closeTime: '22:00',
        openDays: [0, 1, 2, 3, 4, 5, 6],
        status: 'open'
      }
    })
  },

  /**
   * Show form for editing a store
   */
  onEdit: function (e) {
    var storeId = e.currentTarget.dataset.id
    var store = null
    for (var i = 0; i < this.data.stores.length; i++) {
      if (this.data.stores[i].id === storeId) {
        store = this.data.stores[i]
        break
      }
    }
    if (!store) return

    // Parse business hours
    var openTime = '09:00'
    var closeTime = '22:00'
    if (store.businessHours) {
      var parts = store.businessHours.split('-')
      if (parts.length === 2) {
        openTime = parts[0].trim()
        closeTime = parts[1].trim()
      }
    }

    this.setData({
      showForm: true,
      editingStore: store,
      form: {
        id: store.id,
        name: store.name,
        address: store.address,
        phone: store.phone,
        businessHours: store.businessHours,
        openTime: openTime,
        closeTime: closeTime,
        openDays: store.openDays || [0, 1, 2, 3, 4, 5, 6],
        status: store.status
      }
    })
  },

  /**
   * Form input handler
   */
  onFormInput: function (e) {
    var field = e.currentTarget.dataset.field
    var path = 'form.' + field
    var update = {}
    update[path] = e.detail.value
    this.setData(update)
  },

  /**
   * Status switch handler
   */
  onStatusSwitch: function (e) {
    this.setData({
      'form.status': e.detail.value ? 'open' : 'closed'
    })
  },

  /**
   * Time picker handlers
   */
  onOpenTimeChange: function (e) {
    this.setData({ 'form.openTime': e.detail.value })
  },

  onCloseTimeChange: function (e) {
    this.setData({ 'form.closeTime': e.detail.value })
  },

  /**
   * Toggle day for open days
   */
  onToggleDay: function (e) {
    var day = e.currentTarget.dataset.day
    var openDays = this.data.form.openDays.slice()
    var index = openDays.indexOf(day)
    if (index > -1) {
      openDays.splice(index, 1)
    } else {
      openDays.push(day)
    }
    openDays.sort(function(a, b) { return a - b })
    this.setData({ 'form.openDays': openDays })
  },

  /**
   * Submit store form
   */
  onFormSubmit: function () {
    var form = this.data.form

    if (!form.name.trim()) {
      wx.showToast({ title: '请输入门店名称', icon: 'none' })
      return
    }
    if (!form.address.trim()) {
      wx.showToast({ title: '请输入门店地址', icon: 'none' })
      return
    }

    // Validate phone if provided
    if (form.phone && !util.validatePhone(form.phone)) {
      wx.showToast({ title: '请输入正确的电话号码', icon: 'none' })
      return
    }

    // Combine open and close time into businessHours
    var businessHours = form.openTime + '-' + form.closeTime

    var store = {
      id: form.id || util.generateId(),
      name: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      businessHours: businessHours,
      openTime: form.openTime,
      closeTime: form.closeTime,
      openDays: form.openDays,
      status: form.status
    }

    // Save to storage
    var storedStores = wx.getStorageSync('stores') || []
    var found = false
    for (var i = 0; i < storedStores.length; i++) {
      if (storedStores[i].id === store.id) {
        storedStores[i] = store
        found = true
        break
      }
    }
    if (!found) {
      storedStores.push(store)
    }
    wx.setStorageSync('stores', storedStores)

    wx.showToast({ title: '保存成功', icon: 'success' })

    var that = this
    setTimeout(function () {
      that.setData({ showForm: false, editingStore: null })
      that.loadStores()
    }, 500)
  },

  /**
   * Cancel form
   */
  onFormCancel: function () {
    this.setData({
      showForm: false,
      editingStore: null
    })
  },

  /**
   * Stop event propagation (for form panel)
   */
  onStopPropagation: function () {
    // Empty function to stop event propagation
  },

  /**
   * Toggle store status directly from list
   */
  onToggleStatus: function (e) {
    var storeId = e.currentTarget.dataset.id
    var store = null
    for (var i = 0; i < this.data.stores.length; i++) {
      if (this.data.stores[i].id === storeId) {
        store = this.data.stores[i]
        break
      }
    }
    if (!store) return

    var newStatus = store.status === 'open' ? 'closed' : 'open'

    // Save to storage
    var storedStores = wx.getStorageSync('stores') || []
    var found = false
    for (var j = 0; j < storedStores.length; j++) {
      if (storedStores[j].id === storeId) {
        storedStores[j].status = newStatus
        found = true
        break
      }
    }

    if (!found) {
      var copy = JSON.parse(JSON.stringify(store))
      copy.status = newStatus
      storedStores.push(copy)
    }

    wx.setStorageSync('stores', storedStores)
    wx.showToast({
      title: newStatus === 'open' ? '已开始营业' : '已设为休息',
      icon: 'success'
    })

    this.loadStores()
  }
})
