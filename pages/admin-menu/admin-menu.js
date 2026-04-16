var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    dishes: [],
    categories: [],
    stores: [],
    showForm: false,
    editingDish: null,
    form: {
      id: '',
      categoryId: '',
      name: '',
      description: '',
      energy: '',
      remark: '',
      ingredients: '',
      allergens: [],
      images: [],
      storeMenus: {}
    },
    categoryPickerIndex: 0,
    allergenOptions: ['鱼', '虾', '蛋', '花生', '大豆', '麸质', '乳制品', '坚果'],
    allergenChecked: []
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    if (!auth.hasPermission('canManageMenu')) {
      wx.showToast({ title: '无菜品管理权限', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.loadData()
  },

  /**
   * Load dishes, categories, and stores
   */
  loadData: function () {
    var that = this

    // Load categories
    var mockMenu = null
    try {
      mockMenu = require('../../mock/menu')
    } catch (e) {}
    var categories = (mockMenu && mockMenu.categories) || []

    // Load stores
    var mockStore = null
    try {
      mockStore = require('../../mock/store')
    } catch (e) {}
    var stores = (mockStore && mockStore.stores) || []

    // Load dishes
    var dishes = (mockMenu && mockMenu.dishes) || []
    var storedDishes = wx.getStorageSync('dishes') || []

    // Merge: storage overrides by id
    var dishMap = {}
    for (var i = 0; i < dishes.length; i++) {
      dishMap[dishes[i].id] = dishes[i]
    }
    for (var j = 0; j < storedDishes.length; j++) {
      dishMap[storedDishes[j].id] = storedDishes[j]
    }

    var allDishes = []
    for (var k in dishMap) {
      if (dishMap.hasOwnProperty(k)) {
        var dish = dishMap[k]
        // Calculate price range across stores
        var priceMin = Infinity
        var priceMax = 0
        var availableCount = 0
        if (dish.storeMenus) {
          for (var storeId in dish.storeMenus) {
            if (dish.storeMenus.hasOwnProperty(storeId)) {
              var sm = dish.storeMenus[storeId]
              if (sm.price < priceMin) priceMin = sm.price
              if (sm.price > priceMax) priceMax = sm.price
              if (sm.available) availableCount++
            }
          }
        }
        dish.priceRange = priceMin === priceMax
          ? '¥' + priceMin
          : '¥' + priceMin + ' - ¥' + priceMax
        dish.availableCount = availableCount
        dish.totalStores = stores.length

        // Get category name
        dish.categoryName = ''
        for (var c = 0; c < categories.length; c++) {
          if (categories[c].id === dish.categoryId) {
            dish.categoryName = categories[c].name
            break
          }
        }

        allDishes.push(dish)
      }
    }

    that.setData({
      dishes: allDishes,
      categories: categories,
      stores: stores
    })
  },

  /**
   * Show empty form for adding a new dish
   */
  onAdd: function () {
    var stores = this.data.stores
    var storeMenus = {}
    for (var i = 0; i < stores.length; i++) {
      storeMenus[stores[i].id] = { price: 0, available: true, stock: '' }
    }

    this.setData({
      showForm: true,
      editingDish: null,
      form: {
        id: '',
        categoryId: this.data.categories.length > 0 ? this.data.categories[0].id : '',
        name: '',
        description: '',
        energy: '',
        remark: '',
        ingredients: '',
        allergens: [],
        images: [],
        storeMenus: storeMenus
      },
      categoryPickerIndex: 0,
      allergenChecked: []
    })
  },

  /**
   * Edit an existing dish
   */
  onEdit: function (e) {
    var dishId = e.currentTarget.dataset.id
    var dish = null
    for (var i = 0; i < this.data.dishes.length; i++) {
      if (this.data.dishes[i].id === dishId) {
        dish = this.data.dishes[i]
        break
      }
    }
    if (!dish) return

    // Find category index
    var catIndex = 0
    for (var c = 0; c < this.data.categories.length; c++) {
      if (this.data.categories[c].id === dish.categoryId) {
        catIndex = c
        break
      }
    }

    // Build allergen checked state
    var allergenChecked = []
    var allergenOptions = this.data.allergenOptions
    for (var a = 0; a < allergenOptions.length; a++) {
      allergenChecked.push(dish.allergens && dish.allergens.indexOf(allergenOptions[a]) > -1)
    }

    // Ensure all stores have entries
    var storeMenus = JSON.parse(JSON.stringify(dish.storeMenus || {}))
    var stores = this.data.stores
    for (var s = 0; s < stores.length; s++) {
      if (!storeMenus[stores[s].id]) {
        storeMenus[stores[s].id] = { price: 0, available: false, stock: '' }
      } else if (storeMenus[stores[s].id].stock == null) {
        storeMenus[stores[s].id].stock = ''
      }
    }

    this.setData({
      showForm: true,
      editingDish: dish,
      form: {
        id: dish.id,
        categoryId: dish.categoryId,
        name: dish.name,
        description: dish.description || '',
        energy: dish.energy != null ? String(dish.energy) : '',
        remark: dish.remark || '',
        ingredients: (dish.ingredients || []).join('、'),
        allergens: dish.allergens || [],
        images: dish.images || [],
        storeMenus: storeMenus
      },
      categoryPickerIndex: catIndex,
      allergenChecked: allergenChecked
    })
  },

  /**
   * Toggle dish availability for current store (quick toggle from list)
   */
  onToggleAvailable: function (e) {
    var dishId = e.currentTarget.dataset.id
    var storeId = e.currentTarget.dataset.storeid
    var that = this

    // Find dish
    var dish = null
    for (var i = 0; i < this.data.dishes.length; i++) {
      if (this.data.dishes[i].id === dishId) {
        dish = this.data.dishes[i]
        break
      }
    }
    if (!dish || !dish.storeMenus || !dish.storeMenus[storeId]) return

    var newAvailable = !dish.storeMenus[storeId].available

    // Update in storage
    var storedDishes = wx.getStorageSync('dishes') || []
    var found = false
    for (var j = 0; j < storedDishes.length; j++) {
      if (storedDishes[j].id === dishId) {
        if (!storedDishes[j].storeMenus) storedDishes[j].storeMenus = {}
        if (!storedDishes[j].storeMenus[storeId]) {
          storedDishes[j].storeMenus[storeId] = { price: 0, available: false }
        }
        storedDishes[j].storeMenus[storeId].available = newAvailable
        found = true
        break
      }
    }

    if (!found) {
      var copy = JSON.parse(JSON.stringify(dish))
      copy.storeMenus[storeId].available = newAvailable
      storedDishes.push(copy)
    }

    wx.setStorageSync('dishes', storedDishes)
    wx.showToast({ title: newAvailable ? '已上架' : '已下架', icon: 'success' })
    that.loadData()
  },

  /**
   * General form input handler
   */
  onFormInput: function (e) {
    var field = e.currentTarget.dataset.field
    var path = 'form.' + field
    var update = {}
    update[path] = e.detail.value
    this.setData(update)
  },

  /**
   * Category picker change
   */
  onCategoryPick: function (e) {
    var index = parseInt(e.detail.value)
    this.setData({
      categoryPickerIndex: index,
      'form.categoryId': this.data.categories[index] ? this.data.categories[index].id : ''
    })
  },

  /**
   * Allergen checkbox change
   */
  onAllergenChange: function (e) {
    var index = parseInt(e.currentTarget.dataset.index)
    var checked = this.data.allergenChecked.slice()
    checked[index] = !checked[index]

    var allergens = []
    for (var i = 0; i < checked.length; i++) {
      if (checked[i]) {
        allergens.push(this.data.allergenOptions[i])
      }
    }

    this.setData({
      allergenChecked: checked,
      'form.allergens': allergens
    })
  },

  /**
   * Update price for a specific store
   */
  onStoreMenuChange: function (e) {
    var storeId = e.currentTarget.dataset.storeid
    var field = e.currentTarget.dataset.field
    var value = e.detail.value

    if (field === 'price') {
      value = parseFloat(value) || 0
    } else if (field === 'stock') {
      value = value === '' ? '' : (parseInt(value) || 0)
    } else if (field === 'available') {
      value = e.detail.value
    }

    var path = 'form.storeMenus.' + storeId + '.' + field
    var update = {}
    update[path] = value
    this.setData(update)
  },

  /**
   * Choose images for dish
   */
  onChooseImage: function () {
    var that = this
    var currentCount = this.data.form.images.length
    var remaining = 5 - currentCount

    if (remaining <= 0) {
      wx.showToast({ title: '最多上传5张图片', icon: 'none' })
      return
    }

    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var tempFilePaths = res.tempFiles.map(function (file) {
          return file.tempFilePath
        })
        var images = that.data.form.images.concat(tempFilePaths)
        that.setData({ 'form.images': images })
      }
    })
  },

  /**
   * Delete an image from the form
   */
  onDeleteImage: function (e) {
    var index = e.currentTarget.dataset.index
    var images = this.data.form.images.slice()
    images.splice(index, 1)
    this.setData({ 'form.images': images })
  },

  /**
   * Submit the dish form
   */
  onFormSubmit: function () {
    var form = this.data.form

    // Validate
    if (!form.name.trim()) {
      wx.showToast({ title: '请输入菜品名称', icon: 'none' })
      return
    }
    if (!form.categoryId) {
      wx.showToast({ title: '请选择分类', icon: 'none' })
      return
    }

    // Build dish object
    var dish = {
      id: form.id || util.generateId(),
      categoryId: form.categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      energy: form.energy ? parseInt(form.energy) || 0 : 0,
      remark: form.remark ? form.remark.trim() : '',
      ingredients: form.ingredients ? form.ingredients.split(/[、,，]/) : [],
      allergens: form.allergens,
      images: form.images,
      thumbnail: form.images.length > 0 ? form.images[0] : '',
      storeMenus: form.storeMenus,
      tags: [],
      salesCount: {}
    }

    // Save to storage
    var storedDishes = wx.getStorageSync('dishes') || []
    var found = false
    for (var i = 0; i < storedDishes.length; i++) {
      if (storedDishes[i].id === dish.id) {
        storedDishes[i] = dish
        found = true
        break
      }
    }
    if (!found) {
      storedDishes.push(dish)
    }
    wx.setStorageSync('dishes', storedDishes)

    wx.showToast({ title: '保存成功', icon: 'success' })

    var that = this
    setTimeout(function () {
      that.setData({ showForm: false, editingDish: null })
      that.loadData()
    }, 500)
  },

  /**
   * Cancel form
   */
  onFormCancel: function () {
    this.setData({
      showForm: false,
      editingDish: null
    })
  }
})
