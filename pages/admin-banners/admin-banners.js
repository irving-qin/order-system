var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    banners: [],
    filteredBanners: [],
    stores: [],
    currentStoreId: '',
    storeNames: [],
    storePickerIndex: 0,
    showForm: false,
    form: {
      id: '',
      storeId: '',
      imageUrl: '',
      sort: 0,
      enabled: true
    },
    formStorePickerIndex: 0
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    this.loadData()
  },

  /**
   * Load stores and banners
   */
  loadData: function () {
    var that = this

    // Load stores
    var mockStore = null
    try {
      mockStore = require('../../mock/store')
    } catch (e) {}
    var stores = (mockStore && mockStore.stores) || []

    var storedStores = wx.getStorageSync('stores') || []
    // Merge
    var storeMap = {}
    for (var i = 0; i < stores.length; i++) {
      storeMap[stores[i].id] = stores[i]
    }
    for (var j = 0; j < storedStores.length; j++) {
      storeMap[storedStores[j].id] = storedStores[j]
    }
    var allStores = []
    for (var k in storeMap) {
      if (storeMap.hasOwnProperty(k)) {
        allStores.push(storeMap[k])
      }
    }

    var storeNames = ['全部门店']
    for (var s = 0; s < allStores.length; s++) {
      storeNames.push(allStores[s].name)
    }

    // Load banners
    var mockUser = null
    try {
      mockUser = require('../../mock/user')
    } catch (e) {}
    var mockBanners = (mockUser && mockUser.banners) || []
    var storedBanners = wx.getStorageSync('banners') || []

    // Merge by id
    var bannerMap = {}
    for (var bi = 0; bi < mockBanners.length; bi++) {
      bannerMap[mockBanners[bi].id] = mockBanners[bi]
    }
    for (var bj = 0; bj < storedBanners.length; bj++) {
      bannerMap[storedBanners[bj].id] = storedBanners[bj]
    }

    var allBanners = []
    for (var bk in bannerMap) {
      if (bannerMap.hasOwnProperty(bk)) {
        var banner = bannerMap[bk]
        // Attach store name
        banner.storeName = '未知门店'
        for (var st = 0; st < allStores.length; st++) {
          if (allStores[st].id === banner.storeId) {
            banner.storeName = allStores[st].name
            break
          }
        }
        allBanners.push(banner)
      }
    }

    // Sort by sort order
    allBanners.sort(function (a, b) {
      return (a.sort || 0) - (b.sort || 0)
    })

    that.setData({
      stores: allStores,
      storeNames: storeNames,
      banners: allBanners,
      filteredBanners: allBanners
    })
  },

  /**
   * Store filter picker change
   */
  onStoreFilter: function (e) {
    var index = parseInt(e.detail.value)
    var storeId = ''
    if (index > 0 && this.data.stores[index - 1]) {
      storeId = this.data.stores[index - 1].id
    }
    this.setData({
      currentStoreId: storeId,
      storePickerIndex: index
    })
    this.filterBanners()
  },

  /**
   * Filter banners by store
   */
  filterBanners: function () {
    var storeId = this.data.currentStoreId
    var banners = this.data.banners

    if (!storeId) {
      this.setData({ filteredBanners: banners })
      return
    }

    var filtered = []
    for (var i = 0; i < banners.length; i++) {
      if (banners[i].storeId === storeId) {
        filtered.push(banners[i])
      }
    }

    this.setData({ filteredBanners: filtered })
  },

  /**
   * Show add banner form
   */
  onAdd: function () {
    this.setData({
      showForm: true,
      form: {
        id: '',
        storeId: this.data.stores.length > 0 ? this.data.stores[0].id : '',
        imageUrl: '',
        sort: 0,
        enabled: true
      },
      formStorePickerIndex: 0
    })
  },

  /**
   * Delete a banner
   */
  onDelete: function (e) {
    var bannerId = e.currentTarget.dataset.id
    var that = this

    wx.showModal({
      title: '删除确认',
      content: '确定要删除该轮播图吗？',
      confirmText: '删除',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          api.deleteBanner(bannerId).then(function () {
            wx.showToast({ title: '已删除', icon: 'success' })
            that.loadData()
          })
        }
      }
    })
  },

  /**
   * Toggle banner enabled
   */
  onToggleEnabled: function (e) {
    var bannerId = e.currentTarget.dataset.id
    var that = this

    // Find banner
    var banner = null
    for (var i = 0; i < this.data.banners.length; i++) {
      if (this.data.banners[i].id === bannerId) {
        banner = this.data.banners[i]
        break
      }
    }
    if (!banner) return

    var updated = JSON.parse(JSON.stringify(banner))
    updated.enabled = !updated.enabled

    api.saveBanner(updated).then(function () {
      wx.showToast({
        title: updated.enabled ? '已启用' : '已禁用',
        icon: 'success'
      })
      that.loadData()
    })
  },

  /**
   * Choose banner image
   */
  onChooseImage: function () {
    var that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var tempFiles = res.tempFiles
        if (tempFiles && tempFiles.length > 0) {
          that.setData({
            'form.imageUrl': tempFiles[0].tempFilePath
          })
        }
      }
    })
  },

  /**
   * Sort change
   */
  onSortChange: function (e) {
    this.setData({
      'form.sort': parseInt(e.detail.value) || 0
    })
  },

  /**
   * Form store picker
   */
  onFormStorePick: function (e) {
    var index = parseInt(e.detail.value)
    this.setData({
      formStorePickerIndex: index,
      'form.storeId': this.data.stores[index] ? this.data.stores[index].id : ''
    })
  },

  /**
   * Form enabled switch
   */
  onFormEnabledSwitch: function (e) {
    this.setData({
      'form.enabled': e.detail.value
    })
  },

  /**
   * Submit banner form
   */
  onFormSubmit: function () {
    var form = this.data.form

    if (!form.storeId) {
      wx.showToast({ title: '请选择门店', icon: 'none' })
      return
    }
    if (!form.imageUrl) {
      wx.showToast({ title: '请选择图片', icon: 'none' })
      return
    }

    var banner = {
      id: form.id || '',
      storeId: form.storeId,
      imageUrl: form.imageUrl,
      sort: form.sort,
      enabled: form.enabled
    }

    var that = this
    api.saveBanner(banner).then(function () {
      wx.showToast({ title: '保存成功', icon: 'success' })
      that.setData({ showForm: false })
      that.loadData()
    })
  },

  /**
   * Cancel form
   */
  onFormCancel: function () {
    this.setData({ showForm: false })
  }
})
