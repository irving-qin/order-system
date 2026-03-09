var api = require('../../utils/api')
var util = require('../../utils/util')
var region = require('../../utils/region')

// 手机号正则：中国大陆手机号
var PHONE_REG = /^1[3-9]\d{9}$/

Page({
  data: {
    addresses: [],
    showForm: false,
    editingAddress: null,
    form: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      street: ''
    },
    // 地区选择器数据
    regionColumns: [[], [], []],
    regionIndexes: [0, 0, 0],
    regionDisplay: '',
    maxAddresses: 10,
    selectMode: false,
    phoneError: ''
  },

  onLoad: function (options) {
    if (options && (options.select === '1' || options.mode === 'select')) {
      this.setData({ selectMode: true })
    }
    // 初始化省份列表
    var provinces = region.getProvinces()
    var cities = provinces.length > 0 ? region.getCities(provinces[0]) : []
    var districts = cities.length > 0 ? region.getDistricts(provinces[0], cities[0]) : []
    this.setData({
      regionColumns: [provinces, cities, districts],
      regionIndexes: [0, 0, 0]
    })
  },

  onShow: function () {
    this.loadAddresses()
  },

  loadAddresses: function () {
    var userInfo = api.getUserInfo()
    var addresses = []
    if (userInfo && userInfo.addresses) {
      addresses = userInfo.addresses
    }
    this.setData({ addresses: addresses })
  },

  onAdd: function () {
    if (this.data.addresses.length >= this.data.maxAddresses) {
      wx.showToast({
        title: '地址已满，最多保存' + this.data.maxAddresses + '个',
        icon: 'none'
      })
      return
    }
    // 重置选择器到初始状态
    var provinces = region.getProvinces()
    var cities = provinces.length > 0 ? region.getCities(provinces[0]) : []
    var districts = cities.length > 0 ? region.getDistricts(provinces[0], cities[0]) : []
    this.setData({
      showForm: true,
      editingAddress: null,
      form: { name: '', phone: '', province: '', city: '', district: '', street: '' },
      regionColumns: [provinces, cities, districts],
      regionIndexes: [0, 0, 0],
      regionDisplay: '',
      phoneError: ''
    })
  },

  onEdit: function (e) {
    var index = e.currentTarget.dataset.index
    var addr = this.data.addresses[index]

    // 解析已有地址的省市区
    var province = addr.province || ''
    var city = addr.city || ''
    var district = addr.district || ''
    var street = addr.street || addr.address || ''

    var provinces = region.getProvinces()
    var provIndex = 0
    for (var i = 0; i < provinces.length; i++) {
      if (provinces[i] === province) {
        provIndex = i
        break
      }
    }

    var cities = region.getCities(provinces[provIndex] || provinces[0])
    var cityIndex = 0
    for (var j = 0; j < cities.length; j++) {
      if (cities[j] === city) {
        cityIndex = j
        break
      }
    }

    var districts = region.getDistricts(provinces[provIndex] || provinces[0], cities[cityIndex] || cities[0])
    var distIndex = 0
    for (var k = 0; k < districts.length; k++) {
      if (districts[k] === district) {
        distIndex = k
        break
      }
    }

    var display = ''
    if (province) {
      display = province + ' ' + city + ' ' + district
    }

    this.setData({
      showForm: true,
      editingAddress: addr,
      form: {
        name: addr.name,
        phone: addr.phone,
        province: province,
        city: city,
        district: district,
        street: street
      },
      regionColumns: [provinces, cities, districts],
      regionIndexes: [provIndex, cityIndex, distIndex],
      regionDisplay: display,
      phoneError: ''
    })
  },

  onDelete: function (e) {
    var that = this
    var index = e.currentTarget.dataset.index
    wx.showModal({
      title: '提示',
      content: '确定要删除该地址吗？',
      success: function (res) {
        if (res.confirm) {
          var userInfo = api.getUserInfo()
          if (userInfo && userInfo.addresses) {
            userInfo.addresses.splice(index, 1)
            api.saveUserInfo(userInfo)
            var app = getApp()
            app.globalData.userInfo = userInfo
          }
          that.loadAddresses()
          wx.showToast({
            title: '已删除',
            icon: 'success'
          })
        }
      }
    })
  },

  onSetDefault: function (e) {
    var index = e.currentTarget.dataset.index
    var userInfo = api.getUserInfo()
    if (userInfo && userInfo.addresses) {
      for (var i = 0; i < userInfo.addresses.length; i++) {
        userInfo.addresses[i].isDefault = (i === index)
      }
      api.saveUserInfo(userInfo)
      var app = getApp()
      app.globalData.userInfo = userInfo
    }
    this.loadAddresses()
    wx.showToast({
      title: '已设为默认',
      icon: 'success'
    })
  },

  onFormInput: function (e) {
    var field = e.currentTarget.dataset.field
    var form = this.data.form
    form[field] = e.detail.value
    var update = { form: form }

    // 实时校验手机号
    if (field === 'phone') {
      var phone = e.detail.value
      if (phone.length === 11 && !PHONE_REG.test(phone)) {
        update.phoneError = '手机号格式不正确'
      } else if (phone.length > 0 && phone.length < 11) {
        update.phoneError = ''
      } else {
        update.phoneError = ''
      }
    }

    this.setData(update)
  },

  /**
   * 地区选择器 - 列值变化
   */
  onRegionColumnChange: function (e) {
    var column = e.detail.column
    var value = e.detail.value
    var indexes = this.data.regionIndexes
    var columns = this.data.regionColumns

    indexes[column] = value

    var provinces = columns[0]
    if (column === 0) {
      // 省变化，更新市和区
      var cities = region.getCities(provinces[value])
      var districts = cities.length > 0 ? region.getDistricts(provinces[value], cities[0]) : []
      indexes[1] = 0
      indexes[2] = 0
      this.setData({
        'regionColumns[1]': cities,
        'regionColumns[2]': districts,
        regionIndexes: indexes
      })
    } else if (column === 1) {
      // 市变化，更新区
      var provIndex = indexes[0]
      var cities2 = columns[1]
      // 如果列已更新则重新获取
      cities2 = region.getCities(provinces[provIndex])
      var districts2 = cities2.length > 0 ? region.getDistricts(provinces[provIndex], cities2[value]) : []
      indexes[2] = 0
      this.setData({
        'regionColumns[2]': districts2,
        regionIndexes: indexes
      })
    } else {
      this.setData({
        regionIndexes: indexes
      })
    }
  },

  /**
   * 地区选择器 - 确认选择
   */
  onRegionChange: function (e) {
    var indexes = e.detail.value
    var columns = this.data.regionColumns
    var province = columns[0][indexes[0]] || ''
    var city = columns[1][indexes[1]] || ''
    var district = columns[2][indexes[2]] || ''

    var form = this.data.form
    form.province = province
    form.city = city
    form.district = district

    var display = province + ' ' + city + ' ' + district

    this.setData({
      form: form,
      regionIndexes: [indexes[0], indexes[1], indexes[2]],
      regionDisplay: display
    })
  },

  onFormSubmit: function () {
    var form = this.data.form
    if (!form.name.trim()) {
      wx.showToast({ title: '请输入收货人姓名', icon: 'none' })
      return
    }
    if (!form.phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!PHONE_REG.test(form.phone)) {
      this.setData({ phoneError: '请输入正确的11位手机号' })
      wx.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }
    if (!form.province || !form.city || !form.district) {
      wx.showToast({ title: '请选择所在地区', icon: 'none' })
      return
    }
    if (!form.street.trim()) {
      wx.showToast({ title: '请输入详细街道地址', icon: 'none' })
      return
    }

    var userInfo = api.getUserInfo()
    if (!userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    if (!userInfo.addresses) {
      userInfo.addresses = []
    }

    // 组合完整地址显示文本
    var fullAddress = form.province + form.city + form.district + form.street.trim()

    var editingAddress = this.data.editingAddress
    if (editingAddress) {
      // 编辑
      for (var i = 0; i < userInfo.addresses.length; i++) {
        if (userInfo.addresses[i].id === editingAddress.id) {
          userInfo.addresses[i].name = form.name.trim()
          userInfo.addresses[i].phone = form.phone
          userInfo.addresses[i].province = form.province
          userInfo.addresses[i].city = form.city
          userInfo.addresses[i].district = form.district
          userInfo.addresses[i].street = form.street.trim()
          userInfo.addresses[i].address = fullAddress
          break
        }
      }
    } else {
      // 新增
      var newAddr = {
        id: 'addr_' + util.generateId(),
        name: form.name.trim(),
        phone: form.phone,
        province: form.province,
        city: form.city,
        district: form.district,
        street: form.street.trim(),
        address: fullAddress,
        isDefault: userInfo.addresses.length === 0
      }
      userInfo.addresses.push(newAddr)
    }

    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo

    this.setData({
      showForm: false,
      editingAddress: null,
      form: { name: '', phone: '', province: '', city: '', district: '', street: '' },
      regionDisplay: '',
      phoneError: ''
    })
    this.loadAddresses()
    wx.showToast({
      title: editingAddress ? '已保存' : '已添加',
      icon: 'success'
    })
  },

  onFormCancel: function () {
    this.setData({
      showForm: false,
      editingAddress: null,
      form: { name: '', phone: '', province: '', city: '', district: '', street: '' },
      regionDisplay: '',
      phoneError: ''
    })
  },

  onSelectAddress: function (e) {
    if (!this.data.selectMode) return
    var index = e.currentTarget.dataset.index
    var addr = this.data.addresses[index]
    wx.setStorageSync('selectedAddress', addr)
    wx.navigateBack()
  }
})
